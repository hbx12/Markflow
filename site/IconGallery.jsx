import React, { useState } from 'react'
import { Markflow } from '@markflowjs/react'
import { parseDocument } from '@markflowjs/core'
import { glyphs, renderIcon } from './iconSet.js'
import { translations } from './iconWords.js'
import { categories, terms } from './iconTerms.js'
import { Copy, Icon } from './ui.jsx'
import './icons.css'

const classics = ['globe','shield','database','cpu','server']
const featured = 'rocket camera message-circle cloud-upload heart code book-open headphones bell calendar coffee map-pin folder chart-line bot star package mail house zap image globe shield leaf'.split(' ')
const entries = [...Object.entries(glyphs).map(([symbol,{name}])=>({symbol,name})),
  ...classics.map(name=>({name}))].map(entry=>{
  const parts = entry.name.split('-')
  const [group,ar] = terms[parts[0]]
  const words = parts.map(part=>terms[part]?.[1] || translations[part] || part)
  return {...entry, group, ar:words.join(' '), search:normalize([entry.name,entry.symbol,ar,...words,...categories[group]].join(' '))}
}).sort((a,b)=>rank(a)-rank(b) || (a.name<b.name?-1:1))

function rank({name}) {
  const i = featured.indexOf(name)
  return i<0 ? featured.length : i
}
function normalize(text) {
  return text.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/[-_]/g,' ')
}
const size = 24
export default function IconGallery({ t, lang }) {
  const [query,search] = useState('')
  const [category,filter] = useState('')
  const [offset,page] = useState(0)
  const [selected,select] = useState(entries[0])
  const [pixels,resize] = useState(48)
  const [color,paint] = useState('accent')
  const [mode,show] = useState(0)
  const words = normalize(query.trim()).split(/\s+/)
  const results = entries.filter(e=>(!category || String(e.group)===category) &&
    words.every(word=>e.search.includes(word)))
  const {name,symbol,ar} = selected
  const label = t(name.replaceAll('-',' '),ar)
  const token = ':icon['+name+', '+label+']:'
  const graph = {title:t('Upload','رفع'),direction:'horizontal',
    nodes:[{id:'a',label,icon:name},{id:'b',label:t('Server','الخادم'),icon:'server'}],edges:[{from:'a',to:'b'}]}
  const snippets = [token, '~~~diagram\n'+JSON.stringify(graph,null,2)+'\n~~~',
    symbol ? "import { "+symbol+", createIconRenderer } from '@markflowjs/react/icons'\nconst renderIcon = createIconRenderer(["+symbol+"])"
      : '<Markflow document={doc} />']
  const colors = [['fg',t('Text','النص')],['accent',t('Accent','الإبراز')],['pink',t('Pink','الوردي')]]
  const searchLabel = t('Search icons','ابحث عن أيقونة')
  return <section className="glyphs" aria-label={t('Icon browser','معرض الأيقونات')}>
    <div className="glyph-detail">
      <div className="glyph-canvas" style={{'--ink':'var(--'+color+')','--size':pixels+'px'}}>
        <Markflow document={parseDocument(token)} renderIcon={renderIcon}/>
      </div>
      <div className="glyph-adjust">
        <strong dir="ltr">{name}</strong>
        <div className="glyph-options">
          <div dir="ltr">{[32,48,64].map(n=><button key={n} aria-label={n+t(' pixels',' بكسل')}
            aria-pressed={pixels===n} onClick={()=>resize(n)}>{n}</button>)}</div>
          <div>{colors.map(([id,title])=><button key={id} title={title} aria-label={title}
            aria-pressed={color===id} onClick={()=>paint(id)}><i style={{background:'var(--'+id+')'}}/></button>)}</div>
        </div>
      </div>
    </div>
    <div className="glyph-mode">
      {[t('Text','نص'),t('Diagram','مخطط'),t('React','React')].map((title,i)=>
        <button key={i} aria-pressed={mode===i} onClick={()=>show(i)}>{title}</button>)}
      <Copy key={mode+name+lang} t={t} value={snippets[mode]} iconLabel={t('Copy snippet','نسخ الصيغة')}/>
    </div>
    <div className="glyph-source" dir="ltr" aria-live="polite">{snippets[mode]}</div>
    {mode===1 && <Markflow document={parseDocument(snippets[1])} renderIcon={renderIcon}/>}
    <div className="glyph-search">
      <label><Icon name="search"/><input type="search" value={query} aria-label={searchLabel}
        placeholder={searchLabel+' · '+entries.length.toLocaleString('en-US')} onChange={e=>{search(e.target.value);page(0)}}/></label>
      <select value={category} aria-label={t('Category','التصنيف')} onChange={e=>{filter(e.target.value);page(0)}}>
        <option value="">{t('All categories','كل التصنيفات')}</option>
        {categories.map(([en,ar],i)=><option key={en} value={i}>{t(en,ar)}</option>)}
      </select>
    </div>
    <div className="glyph-grid">{results.slice(offset,offset+size).map(entry=>
      <button key={entry.name} aria-label={t(entry.name,entry.ar+' · '+entry.name)} aria-pressed={entry===selected} dir="ltr"
        title={t(entry.name,entry.ar)} onClick={event=>{
          select(entry)
          const preview = event.currentTarget.closest('.glyphs').querySelector('.glyph-detail')
          if (preview.getBoundingClientRect().top<0) preview.scrollIntoView({block:'start'})
        }}>
        {renderIcon(entry)}<span>{entry.name}</span>
      </button>)}</div>
    <div className="glyph-pager">
      <button disabled={!offset} onClick={()=>page(offset-size)}>{t('Previous','السابق')}</button>
      <span role="status">{results.length ? <bdi dir="ltr">{offset+1}–{Math.min(results.length,offset+size)} / {results.length}</bdi> : t('No matches','لا نتائج')}</span>
      <button disabled={offset+size>=results.length} onClick={()=>page(offset+size)}>{t('Next','التالي')}</button>
    </div>
    <small>Lucide 1.98.0 · <a href="./lucide-license.txt">ISC + Feather MIT</a></small>
  </section>
}
