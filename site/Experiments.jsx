import { technical, academic, bibliography, sectionIndex } from '@markflowjs/react/technical'
import React, { lazy, Suspense, useMemo, useState } from 'react'
import { parseDocument, createDocument, applyInput } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { experiments, groups } from './experiments.js'
import { Action, Registry, History, Inspect, Report } from './HostViews.jsx'
import { Icon, Copy, Tool } from './ui.jsx'
import Lab, { Guard } from './Lab.jsx'
import './experiments.css'

const Calculator = lazy(()=>import('./Calculator.jsx'))
const RealPlot = lazy(()=>import("./RealPlot.jsx"))
const Polynomial = lazy(()=>import('./Polynomial.jsx'))
const MathView = lazy(()=>import('./ExperimentMath.jsx'))
const Flow = lazy(()=>import('./ExperimentMermaid.jsx'))
// Read the active host tokens after the site applies its theme.
function usePalette(theme, accent) {
  const [colors,set] = useState(null)
  React.useLayoutEffect(()=>{
    const css = getComputedStyle(document.documentElement)
    const read = name => css.getPropertyValue('--'+name).trim()
    set({surface:read('panel'), node:read('soft'), text:read('fg'),
      stroke:accent || read('accent'), edge:read('muted'), arrow:accent || read('accent')})
  },[theme,accent])
  return colors
}

const hosts = { action:Action, registry:Registry, history:History, inspect:Inspect, report:Report }

function Addon({id,doc,t,palette,radius}) {
  const block = doc.blocks[0]
  const [calc,setCalc] = useState(false)
  const [enabled,toggle] = useState(true)
  const fallback = <>
    <p role="status">{enabled?t('Unsupported · showing source','غير مدعوم · يعرض المصدر'):t('Disabled · showing source','معطّل · يعرض المصدر')}</p>
    <pre dir="ltr">{doc.source}</pre>
  </>
  const waiting = <p role="status">{t('Loading local renderer…','تحميل العارض المحلي…')}</p>
  const allowed = enabled && doc.blocks.length===1 && block.kind==='code' && block.state==='ready' &&
    block.data.lang===id && !block.data.meta && block.data.value.length<= (id==='math'?512:2048)
  const Renderer = id==='math'?MathView:Flow
  return <>
    <div className="xp-controls"><label><input type="checkbox" checked={enabled} onChange={()=>toggle(!enabled)}/>
      {t('Optional adapter','إضافة اختيارية')} · {id==='math'?'KaTeX 0.19.2':'Mermaid 13'}</label></div>
    {allowed?<div className="xp-addon" dir="ltr">
      <Guard revision={block.raw} label={fallback}>
        <Suspense fallback={waiting}><Renderer t={t} key={block.raw} source={block.data.value} display waiting={waiting} palette={palette} radius={radius} zoomLabel={t("Enlarge diagram","تكبير المخطط")}>
          {fallback}
        </Renderer></Suspense>
      </Guard>
    </div>:fallback}
    {id==="math" && <>
      <Suspense fallback={waiting}><Polynomial t={t}/></Suspense>
      <button type="button" aria-expanded={calc} onClick={()=>setCalc(!calc)}>{t('Calculator','الحاسبة')}</button>
      {calc && <Guard label={fallback}><Suspense fallback={waiting}><Calculator t={t}/><RealPlot t={t}/></Suspense></Guard>}
    </>}
  </>
}

function Result({id,text,t,palette,radius}) {
  const [scholar,profile] = useState(false)
  const [tech,enable] = useState(false)
  const [common, dialect] = useState(false)
  const [headless,bare] = useState(false)
  const [custom,style] = useState(true)
  const [rtl,flip] = useState(t(false,true))
  const [finished,end] = useState(true)
  const doc = useMemo(()=>{
    if (id==='safety' && !finished) {
      const rev = {messageId:'local',generation:1}
      return applyInput(createDocument(rev),{...rev,seq:1,kind:'append',text})
    }
    return parseDocument(text,{dialect:common?'commonmark':'gfm'})
  },[text,common,finished,id])
  const [numeric,setNumeric]=useState(false)
  const citations = new Map([['demo',t('Example source','مصدر تجريبي')]])
  const labels=numeric?new Map([['demo','[1]']]):citations
  const Host = hosts[id]
  if (Host) return <Host key={id==='action'||id==='report'?text:id} {...{doc,text,t}}/>
  if (id==='math'||id==='mermaid') return <Addon {...{doc,id,t,palette,radius}}/>
  const options = {
    markdown:[[common,dialect,'CommonMark'],[tech,enable,t("Technical","تقني")],[scholar,profile,t("Academic","أكاديمي")]],
    table:[[rtl,flip,'RTL']],
    diagram:[[custom,style,t('Graphics','الرسوم')]],
    styles:[[custom,style,t('Custom heading','عنوان مخصص')],[headless,bare,'Headless']],
    safety:[[finished,end,t('Finish document','إنهاء المستند')]],
  }
  return <>
    <div className="xp-controls">
      {options[id].map(([checked,update,label])=><label key={label}>
        <input type="checkbox" checked={checked} onChange={()=>update(!checked)}/>{label}</label>)}
      {id==='markdown' && scholar && <label><input type="checkbox" checked={numeric} onChange={()=>setNumeric(!numeric)}/>
        {t('Numeric citations','إحالات رقمية')}</label>}
      <small dir="ltr">{id==='markdown'?doc.dialect:doc.blocks.at(-1)?.state}</small>
    </div>
    <div dir={rtl?'rtl':'ltr'} onClick={event=>{
      const anchor = event.target.closest('a[role="doc-noteref"],a[role="doc-backlink"],a[data-markflow-ref]')
      if (!anchor) return
      event.preventDefault()
      document.getElementById(anchor.hash.slice(1))?.focus()
    }}>
      <Markflow document={doc} steps={{locale:t('en','ar')}} headless={headless} copy={{locale:t('en','ar')}}
        renderIcon={id==='diagram' && !custom?null:undefined}
        renderDiagram={id==='diagram' && !custom?null:undefined}
        renderText={id==="markdown"&&scholar ? academic({citations:labels,prefix:'reply',wiki:new Map([...(doc.blocks.some(b=>b.kind==='heading')?[['Start','paper-section-1']]:[]),['Notes','reply-cite-demo'],['ملاحظات','reply-cite-demo']])}) : undefined}
        renderBlock={id==='markdown' && tech ? technical({alerts:true,tabs:'markdown',grid:true,details:true,definitions:true,diff:true,sections:sectionIndex([doc],'paper'),footnotes:{document:doc,prefix:'mf-example',
          backLabel:t('Back to reference','عودة إلى المرجع')}}) : id==='styles' && custom?(block,view)=>block.kind==='heading'
          ? <div className="xp-pass"><Icon name="globe"/>{view()}</div>:view():undefined}/>
      {id==='markdown' && scholar && bibliography(citations,'reply',t('References','المراجع'))}
    </div>
  </>
}

function Bench({item,t,theme,reduced}) {
  const {source,id,hint,name,invalid,guide} = item
  const [text,edit] = useState(source)
  const [revision,reset] = useState(0)
  const [accent,paint] = useState('')
  const [radius,round] = useState(8)
  const palette = usePalette(theme,accent)
  function load(value) { edit(value); reset(n=>n+1) }
  const live = id==='stream' || id==='code'
  return <article className="xp-bench" data-experiment={id}>
    <div className="xp-title">
      <h2>{name}</h2>
      <Tool icon="replay" label={t('Reset example','إعادة ضبط المثال')} onClick={()=>{load(source); paint(''); round(8)}}/>
    </div>
    <p>{hint}</p>
    {!live && palette && <details className="xp-palette">
      <summary>{t('Customize appearance','تخصيص المظهر')}</summary>
      <div className="xp-controls">
        <label>{t('Accent','لون التمييز')}<input type="color" value={palette.stroke} onChange={e=>paint(e.target.value)}/></label>
        <label>{t('Corners','الحواف')}<input type="range" min="0" max="16" value={radius} onChange={e=>round(Number(e.target.value))}/><bdi>{radius}px</bdi></label>
        <button onClick={()=>{paint('');round(8)}}>{t('Use site defaults','استعادة مظهر الموقع')}</button>
      </div>
    </details>}
    {invalid && <div className="xp-controls">
      <button onClick={()=>load(invalid)}>{id==='report'?t('Try zero orders','جرّب صفر طلبات'):t('Try unsupported input','جرّب مدخلًا غير مدعوم')}</button>
      <button onClick={()=>load(source)}>{t('Restore sample','استرجاع المثال')}</button>
    </div>}
    {live?<Lab key={revision} embedded codeInput={id==='code'} draft={text} {...{edit,t,theme,reduced}}/>:
      <div className="xp-panes">
        <section>
          <div className="cap"><Icon name="code"/>{id==='report'?'JSON':'Markdown'}<Copy value={text} t={t}/></div>
          <textarea spellCheck={false} dir={id==='report'||id==='diagram'||id==='math'||id==='mermaid'||id==='registry'?'ltr':'auto'}
            value={text} onChange={e=>edit(e.target.value)} aria-label={t('Experiment input','مدخل التجربة')}/>
        </section>
        <section>
          <div className="cap"><Icon name="eye"/>{t('Result','النتيجة')}</div>
          <div className="xp-result output" style={{'--markflow-radius':radius+'px','--accent':accent||undefined}}>
            {text.length>4096?<p role="alert">{t('Preview limit: 4,096 UTF-16 units. Shorten the input.','حد المعاينة ٤٠٩٦ وحدة UTF-16. اختصر النص.')}</p>:
              <Guard revision={text} key={revision} label={t('Check the input or reset.','تحقق من المدخل أو أعد الضبط.')}>
                {palette && <Result {...{id,text,t,palette,radius}}/>}
              </Guard>}
          </div>
        </section>
      </div>}
    <div className="xp-foot">
      <a href={'#docs/'+guide}>{t('Read the guide','اقرأ الدليل')} ↗</a>
      <a href="#play">{t('Open playground','افتح المحرر')} <Icon name="arrow"/></a>
    </div>
  </article>
}

const href = item => '#experiments/'+item.id
export default function Experiments({t,theme,reduced,slug}) {
  const items = experiments(t)
  const item = items.find(x=>x.id===slug) ?? items[0]
  const [query,search] = useState('')
  const matching = items.filter(x=>(x.name+' '+x.id+' '+x.hint).toLowerCase().includes(query.trim().toLowerCase()))
  return <div className="xp">
    <div className="xp-intro">
      <div className="eyebrow"><i className="on"/>{t('Local examples','أمثلة محلية')}</div>
      <h1>{t('Experiments','تجارب')}<em>.</em></h1>
      <p>{t('Edit the input and inspect the result. Switching examples resets your changes.',
        'عدّل المدخل وتفحّص النتيجة. ينتقل كل مثال إلى حالته الأصلية عند تبديل التجربة.')}</p>
    </div>
    <div className="xp-layout">
      <div className="xp-index" role="navigation" aria-label={t('Experiment index','فهرس التجارب')}>
        <label><Icon name="search"/><input type="search" value={query} onChange={e=>search(e.target.value)}
          placeholder={t('Search experiments','ابحث في التجارب')} aria-label={t('Search experiments','ابحث في التجارب')}
          onKeyDown={e=>{
            if (e.key==='Escape') search('')
            if (e.key==='Enter' && matching.length) { location.hash = href(matching[0]); search('') }
          }}/></label>
        {!matching.length && <p role="status">{t('No matches','لا نتائج')}</p>}
        {groups.map((group,i)=>{
          const results = matching.filter(x=>x.group===i)
          return results.length>0 && <div key={i}><strong>{t(...group)}</strong>
            {results.map(x=><a href={href(x)} key={x.id} onClick={()=>search('')} aria-current={item===x?'page':undefined}>{x.name}</a>)}
          </div>
        })}
      </div>
      <select className="xp-picker" aria-label={t('Choose an experiment','اختر تجربة')} value={item.id}
        onChange={e=>{location.hash='#experiments/'+e.target.value}}>
        {groups.map((group,i)=><optgroup label={t(...group)} key={i}>
          {items.filter(x=>x.group===i).map(x=><option key={x.id} value={x.id}>{x.name}</option>)}
        </optgroup>)}
      </select>
      <Bench key={item.id} {...{item,t,theme,reduced}}/>
    </div>
  </div>
}
