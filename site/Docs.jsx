import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Markflow } from '@markflowjs/react'
import { parseDocument } from '@markflowjs/core'
import catalog from 'virtual:guides'
import { expand, previewText } from './docs/expand.mjs'
import { highlights } from './highlight.js'
import { Icon, Copy } from './ui.jsx'
import './docs.css'

const IconGallery = React.lazy(()=>import('./IconGallery.jsx'))
const url = (slug, section) => '#docs/'+slug+(section ? '/'+section : '')

function Directory({ pages, active, t }) {
  const [query, search] = useState('')
  const [open, menu] = useState(false)
  const [choice, choose] = useState(0)
  const field = useRef(null)
  const list = useRef(null)
  const needle = query.trim().toLowerCase()
  const matches = needle ? pages.filter(p=>p.index.includes(needle))
    .sort((a,b)=>Number(b.title.toLowerCase().includes(needle))-Number(a.title.toLowerCase().includes(needle))) : []
  function close() { search(''); menu(false); choose(0) }
  useEffect(close,[active])
  useEffect(()=>{
    function shortcut(event) {
      if (event.key==='Escape') { close(); field.current.blur(); return }
      if (event.target.closest('textarea,input,[contenteditable]')) return
      if ((event.key==='/' || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase()==='k'))) {
        event.preventDefault()
        field.current.focus()
      }
    }
    window.addEventListener('keydown',shortcut)
    return ()=>window.removeEventListener('keydown',shortcut)
  },[])
  useEffect(()=>{
    const current = list.current?.querySelector('[aria-current]')
    if (current && list.current.clientHeight) {
      list.current.scrollTop = Math.max(0,current.offsetTop - list.current.clientHeight/2)
    }
  },[active,open,needle])
  function keydown(event) {
    if (!matches.length) return
    if (event.key==='Enter') {
      event.preventDefault()
      list.current.querySelectorAll('a')[choice]?.click()
    } else if (['ArrowUp','ArrowDown'].includes(event.key)) {
      event.preventDefault()
      const next = (choice + (event.key==='ArrowDown'?1:-1) + matches.length) % matches.length
      choose(next)
      list.current.querySelectorAll('a')[next]?.scrollIntoView({block:'nearest'})
    }
  }
  return <div className="directory" role="navigation" aria-label={t('Guides','الأدلة')}>
    <div className="find-row">
      <label><Icon name="search"/><input type="search" ref={field} value={query}
        aria-label={t('Search guides','بحث في الأدلة')} placeholder={t('Search docs','ابحث في الوثائق')}
        aria-describedby={needle?"guide-results":undefined} aria-controls="guide-links" aria-keyshortcuts="Control+k Meta+k /" onKeyDown={keydown}
        onChange={e=>{search(e.target.value); choose(0)}}/>{!query && <kbd>/</kbd>}</label>
      <button className="browse" aria-expanded={open || !!needle} aria-controls="guide-links"
        onClick={()=>needle?close():menu(!open)}>{needle || open ? t('Close','إغلاق') : t('Guides','الأدلة')} ⌄</button>
    </div>
    <div ref={list} id="guide-links" className={open||needle?'shown':''}>
      {needle ? <>
        <small id="guide-results" role="status" aria-live="polite">{t('Results','النتائج')} · {matches.length}
          {matches[choice] && <span className="guide-announcement"> · {choice+1} · {matches[choice].title}</span>}</small>
        {matches.map((p,i)=>{
          const start = Math.max(0,p.index.indexOf(needle)-28)
          return <a key={p.slug} href={url(p.slug)} onClick={close} data-chosen={choice===i}>
            {p.title}<span dir="auto">{p.markdown.slice(start,start+90).replace(/[#~`]/g,'')}…</span>
          </a>
        })}
        {!matches.length && <p>{t('No results. Try a shorter term.','لا توجد نتائج. جرّب كلمة أقصر.')}</p>}
      </> : catalog.groups.map(([en,ar],i)=><div key={en}>
        <strong>{t(en,ar)}</strong>
        {pages.filter(p=>p.group===i).map(p=><a key={p.slug} href={url(p.slug)}
          aria-current={active===p.slug?'page':undefined} onClick={close}>{p.title}</a>)}
      </div>)}
    </div>
  </div>
}

function Contents({ page, section, t }) {
  const title = t('On this page','في هذه الصفحة')
  const links = page.sections.map(s=><a key={s.id} href={url(page.slug,s.id)}
    aria-current={s.id===section?'location':undefined}>{s.label}</a>)
  return <>
    <div className="outline" role="navigation" aria-label={title}><strong>{title}</strong>{links}</div>
    <details className="compact-outline" onClick={e=>{if(e.target.closest("a")) e.currentTarget.open=false}}><summary>{title}</summary>{links}</details>
  </>
}

export default function Docs({ t, lang, theme, slug, section }) {
  const pages = useMemo(()=>catalog.pages[lang].map(page=>expand(catalog,page)),[lang])
  const position = Math.max(0,pages.findIndex(page=>page.slug===slug))
  const page = pages[position]
  const doc = useMemo(()=>parseDocument(page.body,{messageId:page.slug}),[page])
  const headings = doc.blocks.filter(b=>b.kind==='heading' && b.data.depth===2)
  const snippets = doc.blocks.filter(b=>b.kind==='code')
  const [current, setCurrent] = useState(section)
  useEffect(()=>{
    document.title = page.title+' · Markflow'
    const nodes = page.sections.map(s=>document.getElementById('topic-'+s.id))
    const target = nodes.find(el=>el?.id==='topic-'+section) || document.getElementById('guide-title')
    if (section) target.scrollIntoView({block:'start'})
    target.focus({preventScroll:true})
    const mark = () => {
      const last = nodes.findLastIndex(el=>el && el.getBoundingClientRect().top<=110)
      setCurrent(page.sections[Math.max(0,last)]?.id)
    }
    if (section && nodes.includes(target)) setCurrent(section)
    else mark()
    window.addEventListener('scroll',mark,{passive:true})
    return ()=>window.removeEventListener('scroll',mark)
  },[page,section])
  function render(block, view) {
    if (block.kind==='heading') {
      if (block.data.depth===1) return <>
        <h1 id="guide-title" tabIndex={-1}>{page.title}</h1>
        {page.slug==='icons' && <React.Suspense fallback={<p role="status">{t('Loading icons…','تحميل الأيقونات…')}</p>}>
          <IconGallery t={t} lang={lang}/>
        </React.Suspense>}
      </>
      const entry = page.sections[headings.indexOf(block)]
      return <h2 id={'topic-'+entry.id} tabIndex={-1}>
        <a href={url(page.slug,entry.id)}>{entry.label}<span aria-hidden="true"> #</span></a>
      </h2>
    }
    const demo = block.raw.match(/^\{\{preview:(.+)\}\}$/)
    if (demo) return <div className="live-doc">
      <div className="cap"><Icon name="eye"/>{t('Rendered output','نتيجة العرض')}</div>
      <Markflow document={parseDocument(previewText(catalog,demo[1]))}/>
    </div>
    if (block.kind!=='code') return view()
    const file = page.files[snippets.indexOf(block)]
    return <div className="snippet" dir="ltr" data-terminal={file === 'Terminal' || undefined}>
      <div className="cap"><Icon name="code"/><bdi>{file}</bdi><Copy value={block.data.value} t={t}/></div>
      {highlights[theme](block,view)}
    </div>
  }
  const [en,ar] = catalog.groups[page.group]
  const experiment = {formats:'markdown',copy:'table',highlight:'code',stream:'stream',styles:'styles',
    diagram:'diagram',compatibility:'mermaid',data:'report',extensions:'registry',actions:'action',
    messages:'history',inspector:'inspect',safety:'safety'}[page.slug]
  return <div className="reader">
    <Directory pages={pages} active={page.slug} t={t}/>
    <Contents key={"outline-"+page.slug} {...{page,section:current,t}}/>
    <article key={page.slug}>
      <div className="guide-meta">
        <span>{t(en,ar)} <bdi dir="ltr">{page.slug==='icons' ? t('0.3.0 source','مصدر 0.3.0') : 'npm 0.2.0'}</bdi></span>
        <Copy value={page.markdown+'\n'} t={t} label={t('Copy Markdown','نسخ Markdown')}/>
      </div>
      {['overview','start','vanilla','hosts','dom'].includes(page.slug) &&
        <div className="guide-paths" role="navigation" aria-label={t('Choose a renderer','اختر العارض')}>
          <strong>{t('Integration','التكامل')}</strong>
          {['start','vanilla','hosts','dom'].map((slug,i)=>
            <a key={slug} dir="ltr" href={url(slug)} aria-current={page.slug===slug?'page':undefined}>
              {['React','Vanilla JS / TS','Vue / Svelte','DOM · 0.2'][i]}
            </a>)}
        </div>}
      {!['icons','preview','data','overview','compatibility'].includes(page.slug) && <a className="preview-path" href="#docs/preview">{t('0.2.0 setup & examples','تثبيت 0.2.0 والأمثلة')} ↗</a>}
      <Markflow document={doc} renderBlock={render}/>
      <a className="edit-link" href={experiment?'#experiments/'+experiment:'#experiments'}><Icon name="pulse"/>{experiment?t('Try this feature','جرّب هذه الميزة'):t('Try live experiments','جرّب الأمثلة الحية')} ↗</a>
      <div className="neighbors">
        {[-1,1].map(delta=>{
          const next = pages[position+delta]
          return next ? <a key={delta} href={url(next.slug)}>
            <small>{delta===1?t('Next','التالي'):t('Previous','السابق')}</small>
            <span>{next.title} <Icon name="arrow"/></span>
          </a> : <span key={delta}/>
        })}
      </div>
    </article>
  </div>
}
