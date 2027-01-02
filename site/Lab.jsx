import React, { useEffect, useRef, useState, Suspense } from 'react'
import { applyInput, createDocument, parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { Compare, examples, start, advance, useVisible } from './Stream.jsx'
import { highlights } from './highlight.js'
import { Icon, Tool, Copy } from './ui.jsx'

const limit = 4096
function preview(text) {
  if (text.length > limit) return null
  try {
    const doc = parseDocument(text)
    const last = doc.blocks.at(-1)
    if (last?.state !== 'fallback' || last.data.type !== 'code') return doc
    // The editor is still receiving text. Explicit finish/cancel keep their fallbacks.
    const id = { messageId: doc.messageId, generation: doc.generation }
    return applyInput(createDocument(id), { ...id, kind:'snapshot', seq:1, text })
  } catch {
    return null
  }
}

export class Guard extends React.Component {
  state = { failed:false }
  componentDidUpdate(previous) {
    if (this.state.failed && previous.revision !== this.props.revision) this.setState({failed:false})
  }
  static getDerivedStateFromError() { return { failed:true } }
  render() {
    return this.state.failed ? <div role="alert">{this.props.label}</div> : this.props.children
  }
}

export default function Lab({ t, theme, draft, edit, reduced, embedded = false, codeInput = false }) {
  const [sample] = useState(()=>examples(t,true)[0][2])
  const text = draft ?? sample
  const [run, set] = useState(null)
  const [speed, rate] = useState(115)
  const [split, compare] = useState(false)
  const [headless, bare] = useState(false)
  const [readable, preserve] = useState(true)
  const [color, paint] = useState(true)
  const [icons, allowIcons] = useState(false)
  const [iconSet, loaded] = useState(null)
  useEffect(()=>{
    if (!icons || iconSet) return
    let current = true
    import('./iconSet.js').then(set=>{ if (current) loaded(set) },
      ()=>{ if (current) loaded({failed:true}) })
    return ()=>{ current=false }
  },[icons,iconSet])
  const [copy, tools] = useState(true)
  const [rtl, flip] = useState(t(false,true))
  const [error, fail] = useState(false)
  const revision = useRef(0)
  const panel = useRef(null)
  const doc = React.useMemo(()=>run?.doc ?? preview(text), [run,text])
  const playing = !!run?.playing
  const active = run?.doc.phase === 'streaming'
  const cancelled = doc?.phase === 'cancelled'
  const invalid = !doc || error
  const visible = useVisible(panel)
  useEffect(()=>{
    if (reduced) set(prev=>prev && {...prev, playing:false})
  },[reduced])
  useEffect(()=>{
    if (!visible || !playing) return
    const timer = setTimeout(()=>{
      try { set(advance(run)) }
      catch { set(null); fail(true) }
    },speed)
    return ()=>clearTimeout(timer)
  },[run,speed,visible,playing])
  function change(value) {
    edit(value)
    set(null)
    fail(false)
    revision.current++
  }
  function replay() {
    try { set(start(text,false,++revision.current)) }
    catch { fail(true) }
  }
  function cancel() {
    set({...run, playing:false, doc:applyInput(doc,{...run.id,kind:'cancel',seq:doc.seq+1})})
  }
  const status = invalid ? t('Check input','راجع المدخل') : playing ? t('Streaming','جارٍ البث')
    : cancelled ? t('Cancelled','ملغى') : active ? t('Paused','متوقف') : run ? t('Complete','اكتمل') : t('Preview','معاينة')
  const errorLabel = t('Cannot render this input. Edit the source to retry.','تعذّر العرض. عدّل النص للمحاولة مجددًا.')
  const hint = !text ? t('Type or paste Markdown to begin.','اكتب نصًا أو الصقه للبدء.') : text.length > limit ? t('Shorten the input to 4,096 UTF-16 units. Your draft is intact.','اختصر النص إلى ٤٠٩٦ وحدة UTF-16. المسودة محفوظة في المحرر.')
    : invalid ? errorLabel : cancelled && readable ? t('Reading the received Markdown without extensions. Replay starts a new generation.','تقرأ الجزء المستلم دون إضافات. تبدأ الإعادة جيلًا جديدًا.') : cancelled ? t('Showing the received source. Replay starts a new generation.','يظهر النص المستلم. تبدأ الإعادة جيلًا جديدًا.')
    : doc.blocks.some(b=>b.state==='fallback') ? t('Incomplete block kept as text. Check the closing fence.','كتلة غير مكتملة معروضة كنص. تحقّق من علامة الإغلاق.')
    : doc.blocks.some(b=>b.state==='open') ? t('Open block · more text may change this view.','كتلة مفتوحة · قد يتغير العرض مع وصول المزيد.')
    : t('Edit to preview the full text. Play sends up to 9 code points per tick.','عدّل لمعاينة النص كاملًا. يرسل التشغيل حتى ٩ نقاط ترميز لكل دفعة.')
  const disabled = invalid || !text
  return <div className="lab">
    {!embedded && <div className="lead">
      <div className="eyebrow"><i className="on"/>{t('Local session','جلسة محلية')}</div>
      <h1>{t('Playground','ساحة التجربة')}<em>.</em></h1>
      <p>{t('Paste Markdown, then stream it one chunk at a time. Your draft stays in this tab until reload.','الصق النص وجرّب بثّه دفعة بدفعة. تبقى المسودة في التبويب حتى إعادة التحميل.')}</p>
    </div>}
    <div className="switches">
      {[[rtl,flip,'RTL'],[headless,bare,'Headless'],[copy,tools,t('Copy controls','أدوات النسخ')],[color,paint,t('Highlight','التلوين')],[readable,preserve,t('Keep formatting on cancel','احتفظ بالتنسيق عند الإلغاء')]].map(([on,toggle,label])=>
        <label key={label}><input type="checkbox" checked={on} disabled={toggle===tools && headless} onChange={()=>toggle(!on)}/>{label}</label>)}
      {!embedded && <label><input type="checkbox" checked={icons} onChange={e=>allowIcons(e.target.checked)}/>
        {t('Icon library','مكتبة الأيقونات')}</label>}
      {!embedded && <button aria-pressed={split} onClick={()=>compare(!split)}><Icon name="compare"/>{t('Compare with Streamdown','قارن مع Streamdown')}</button>}
    </div>
    {icons && !iconSet?.renderIcon && <span role="status">{iconSet?.failed
      ? t('Icons unavailable. Showing labels.','تعذر تحميل الأيقونات. تظهر التسميات.')
      : t('Loading icons…','تحميل الأيقونات…')}</span>}
    <div className="console" ref={panel}>
      <div className="bar">
        <span role="status" className="status"><i className={playing?'on':''}/>{status}</span>
        <progress aria-label={t('Stream progress','تقدم البث')} value={run?.count ?? 0} max={run?.parts.length ?? 1}/>
        <select aria-label={t('Tick interval','زمن الدفعة')} dir="ltr" value={speed} onChange={e=>rate(Number(e.target.value))}>
          {[350,115,35].map(n=><option key={n} value={n}>{n} ms</option>)}
        </select>
        <Tool disabled={disabled} icon={playing?'pause':'play'} label={playing?t('Pause','إيقاف مؤقت'):active?t('Resume','متابعة'):t('Play','تشغيل')}
          onClick={()=>active ? set({...run,playing:!playing}) : replay()}/>
        <button disabled={!active} title={t('Cancel','إلغاء')} aria-label={t('Cancel','إلغاء')} onClick={cancel}><span className="stop"/></button>
        <Tool disabled={disabled} label={t('Replay','إعادة البث')} icon="replay" onClick={replay}/>
      </div>
      {run && <div className="chunk">
        <span>{t('Last chunk','آخر دفعة')}</span>
        <code dir="ltr">{JSON.stringify(run.parts[run.count-1])}</code>
        <bdi dir="ltr">{run.count} / {run.parts.length}</bdi>
      </div>}
      <p id="input-note" className="note" role={invalid?'alert':undefined}>{hint}</p>
      <div className={'split'+(split?' triple':'')}>
        <section>
          <div className="cap"><Icon name="code"/>Markdown<small dir="ltr">{text.length} / {limit}</small><Copy value={text} t={t}/></div>
          <textarea aria-label="Markdown" aria-describedby="input-note" aria-invalid={invalid} dir={rtl && !codeInput?'rtl':'ltr'} value={text} spellCheck={false} onChange={e=>change(e.target.value)}/>
        </section>
        {['Markflow',...(split?['Streamdown']:[])].map(name=><section key={name}>
          <div className="cap"><Icon name="eye"/>{name}{cancelled && name==='Markflow' && <Copy value={doc.source} t={t}/>}</div>
          <div className={'pane output'+(name==='Streamdown'?' other':'')} tabIndex={0} dir={rtl?'rtl':'ltr'}>
            {!invalid && <Guard revision={revision.current} label={errorLabel}>
              {name==='Markflow'?<Markflow renderIcon={icons ? iconSet?.renderIcon : undefined} cancelView={readable?'markdown':'source'} steps={{locale:t('en','ar')}} codeHeader document={doc} headless={headless} copy={copy && {locale:t('en','ar')}} renderBlock={color?highlights[theme]:undefined}/>:
                <Suspense fallback={t('Loading…','تحميل…')}><Compare custom text={doc.source} playing={playing} color={color}/></Suspense>}
            </Guard>}
          </div>
        </section>)}
      </div>
    </div>
    {headless && <p className="note">{t('Headless removes the Markflow wrapper and copy controls. Site styles still apply.','يزيل Headless حاوية Markflow وأزرار نسخها. تبقى أنماط الموقع.')}</p>}
    {split && <p className="note">{t('Both receive the current prefix. Markflow 0.3.0 uses document events. Streamdown 2.8.4 receives text in streaming mode and may repair unfinished syntax. Its custom view skips HTML and disables images and links. Headless and copy settings affect Markflow only.','يصل النص نفسه إلى الطرفين. يتلقى Markflow 0.3.0 أحداث المستند وStreamdown 2.8.4 النص بوضع البث وقد يكمل الصيغ الناقصة. عطّلنا HTML والصور والروابط في عرضه المخصص. إعدادا Headless والنسخ خاصان بـ Markflow.')} {color?'Shiki 4.8.2 · @streamdown/code 2.0.2. ':''}<a href="#compare">{t('Compare standard samples','قارن العينات القياسية')} ↗</a></p>}
    {!embedded && <a className="edit-link" href="#experiments/code"><Icon name="pulse"/>{t('Try guided experiments','استكشف التجارب الموجّهة')} ↗</a>}
    {!embedded && <a className="edit-link" href="#docs/preview">{t('Explore the 0.2.0 APIs','استكشف واجهات 0.2.0')} ↗</a>}
    <a className="edit-link" href="#docs/stream">{t('How streaming works','كيف يعمل البث')} <Icon name="arrow"/></a>
  </div>
}
