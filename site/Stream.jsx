import { highlights } from './highlight.js'
import React, { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createDocument, applyInput } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { Icon, Tool, Copy } from './ui.jsx'

const copyOptions = {
  en: { labels: { table: 'Copy Markdown table' } },
  ar: { locale: 'ar', labels: { table: 'نسخ جدول Markdown' } },
}

export const Compare = lazy(() => import('./Compare.jsx'))

export function examples(t, compare) {
  const graph = {
    title: t('Request path','مسار الطلب'), direction:'horizontal',
    nodes: [
      { id:'a', label:t('Browser','المتصفح'), icon:'globe' },
      { id:'b', label:t('Server','الخادم'), icon:'server' },
      { id:'c', label:t('Storage','التخزين'), icon:'database' }
    ],
    edges: [{ from:'a', to:'b' }, { from:'b', to:'c' }]
  }
  return [
    ['pulse', t('Overview','نظرة عامة'), [
      '## ' + t('Edge deployment','نشر التطبيق'),
      (compare ? '' : ':icon[globe, ' + t('Global','عالمي') + ', success]: ') + '**' + t('Live','نشط') + '** · ' + t('Three regions online','ثلاث مناطق متصلة'),
      t('| Region | Latency | Status |\n| :--- | ---: | :--- |\n| Riyadh | 18 ms | Ready |\n| London | 32 ms | Ready |\n| Tokyo | 41 ms | Ready |','| المنطقة | التأخير | الحالة |\n| :--- | ---: | :--- |\n| الرياض | 18 ms | جاهز |\n| لندن | 32 ms | جاهز |\n| طوكيو | 41 ms | جاهز |'),
      '~~~js\nconst regions = ["ruh", "lhr", "tyo"]\n~~~',
      ...(compare ? [] : ['~~~diagram\n' + JSON.stringify(graph,null,2) + '\n~~~'])
    ].join('\n\n')],
    ['code', t('Code','كود'), '## ' + t('Welcome message','رسالة الترحيب') + '\n\n~~~jsx\n' +
      "const names = ['Riyadh', '東京', 'London']\n\nexport function Welcome() {\n  return names.map(city => (\n    <p key={city}>Hello · {city}</p>\n  ))\n}\n~~~"],
    ['table', t('Table','جدول'), '## ' + t('Flight schedule','جدول الرحلات') + '\n\n| City | Gate | Local time |\n| :--- | :---: | ---: |\n| الرياض | B2 | 09:20 |\n| London | A4 | 11:45 |\n| 東京 | C7 | 15:00 |'],
    ['diagram', t('Diagram','مخطط'), '~~~diagram\n' + JSON.stringify(graph,null,2) + '\n~~~']
  ]
}

// Split by Unicode code point. Both views receive exactly the same prefix.
export function start(text, complete, generation) {
  const parts = text.match(/[\s\S]{1,9}/gu)
  const id = { messageId:'preview', generation }
  let state = { parts, id, doc:createDocument(id), count:0, playing:true }
  if (complete) while (state.playing) state = advance(state)
  else state = advance(state)
  return state
}
export function advance(state) {
  const { doc, id, parts, count } = state
  const next = applyInput(doc, { ...id, seq:doc.seq+1, kind:'append', text:parts[count] })
  const done = count+1 === parts.length
  return { ...state, count:count+1, playing:!done,
    doc: done ? applyInput(next, { ...id, seq:next.seq+1, kind:'finish' }) : next }
}

function Source({ text }) {
  return <pre className="source" dir="ltr">{text.split('\n').map((line,i) =>
    <span key={i} dir="auto" className={line.startsWith('#') ? 'heading' : ''}>
      {line.split(/(\*\*.*?\*\*|:icon\[.*?\]:|~~~\w*|\||"[^"]*")/g).map((bit,j) =>
        j%2 ? <b key={j}>{bit}</b> : bit)}
    </span>)}</pre>
}

// This host view is only for the local three-node sample.
function Explore({ graph, t }) {
  const [active, choose] = useState(graph.nodes[0].id)
  const details = {
    a:t('The browser sends a request.','يرسل المتصفح طلبًا.'),
    b:t('The server checks the request.','يتحقق الخادم من الطلب.'),
    c:t('Storage returns the requested data.','تعيد وحدة التخزين البيانات المطلوبة.')
  }
  return <>
    <div className="nodes">
      {graph.nodes.map((node,i)=><React.Fragment key={node.id}>
        {i>0 && <Icon name="arrow"/>}
        <button aria-pressed={active===node.id} onClick={()=>choose(node.id)}>
          <Icon name={['globe','code','table'][i]}/>{node.label}
        </button>
      </React.Fragment>)}
    </div>
    <p role="status">{details[active]}</p>
  </>
}

export function useVisible(panel) {
  const [visible,show] = useState(false)
  useEffect(()=>{
    let inside = false
    const sync = () => show(inside && !document.hidden)
    const observer = new IntersectionObserver(([entry])=>{inside=entry.isIntersecting; sync()})
    observer.observe(panel.current)
    document.addEventListener('visibilitychange',sync)
    return ()=>{observer.disconnect(); document.removeEventListener('visibilitychange',sync)}
  },[panel])
  return visible
}

function Replay({ text, t, compare, explore, reduced, theme }) {
  const [state, update] = useState(() => start(text,reduced,1))
  const { playing, count, parts, doc } = state
  const done = count === parts.length
  const area = useRef(null)
  const panel = useRef(null)
  const visible = useVisible(panel)
  useEffect(() => {
    if (!playing || !visible) return
    const timer = setInterval(() => update(prev => prev.playing ? advance(prev) : prev), 115)
    return () => clearInterval(timer)
  }, [playing,visible])
  useEffect(() => {
    if (reduced) update(prev => ({ ...prev, playing:false }))
  }, [reduced])
  useEffect(() => {
    if (area.current) area.current.scrollTop = done ? 0 : area.current.scrollHeight
  }, [count,done])
  const replay = () => update(start(text,false,state.id.generation+1))
  const play = () => done ? replay() : update(prev=>({...prev, playing:!prev.playing}))
  return <div className="console" ref={panel}>
    <div className="bar">
      <span className="status"><i className={playing?'on':''}/>{playing?t('Streaming','جارٍ البث'):done?t('Complete','اكتمل'):t('Paused','متوقف')}</span>
      <progress value={count} max={parts.length} aria-label={t('Stream progress','تقدم البث')}/>
      <small dir="ltr">{count} / {parts.length}</small>
      <Tool label={playing?t('Pause','إيقاف مؤقت'):done?t('Play','تشغيل'):t('Resume','متابعة')} icon={playing?'pause':'play'} onClick={play}/>
      <Tool label={t('Replay','إعادة البث')} icon="replay" onClick={replay}/>
    </div>
    <div className="split">
      {!compare && <section>
        <div className="cap"><Icon name="code"/>{t('Markdown source','مصدر Markdown')}<Copy value={doc.source} t={t}/></div>
        <div className="pane" ref={area} tabIndex={0}><Source text={doc.source}/></div>
      </section>}
      <section>
        <div className="cap"><Icon name="eye"/>{compare?'Markflow':t('Live preview','المعاينة المباشرة')}</div>
        <div className="pane output" tabIndex={0}><Markflow steps={{locale:t('en','ar')}} codeHeader document={doc} copy={t(copyOptions.en,copyOptions.ar)} renderBlock={highlights[theme]}
          renderDiagram={explore ? graph => <Explore graph={graph} t={t}/> : undefined}/></div>
      </section>
      {compare && <section>
        <div className="cap"><Icon name="eye"/>Streamdown</div>
        <div className="pane output other" tabIndex={0} dir="auto"><Compare text={doc.source} playing={playing}/></div>
      </section>}
    </div>
    {compare && <details><summary>{t('Inspect shared input','عرض المدخل المشترك')}</summary><Source text={doc.source}/></details>}
  </div>
}

function exploreHint(t,selected) {
  return selected===3 ? t('Select a node to inspect it. This example uses renderDiagram.', 'اختر عقدة لتفحّصها. يستخدم هذا المثال renderDiagram.') : t('Local sample data.','بيانات تجريبية محلية.')
}

export function Stream({ t, compare, reduced, theme }) {
  const [selected, select] = useState(0)
  const samples = examples(t,compare).slice(0,compare ? 3 : 4)
  return <>
    <div className="tabs">
      {samples.map(([icon,label],i) => <button key={icon} aria-pressed={selected===i} onClick={()=>select(i)}><Icon name={icon}/>{label}</button>)}
    </div>
    <Suspense fallback={<p role="status">{t('Loading renderers…','جارٍ تحميل العارضين…')}</p>}>
      <Replay explore={!compare && selected===3} key={selected} text={samples[selected][2]} {...{t,compare,reduced,theme}}/>
    </Suspense>
    <p className="note">{compare
      ? t('Markflow 0.0.0 (local) + Shiki 4.8.2 · Streamdown 2.8.4 (streaming, default controls) + @streamdown/code 2.0.2. Same Markdown, up to 9 code points every 115 ms. Sample data only. This compares rendering, not speed.',
      'Markflow 0.0.0 محلي مع Shiki 4.8.2 مقابل Streamdown 2.8.4 بوضع البث وأدواته الافتراضية مع @streamdown/code 2.0.2. النص نفسه بدفعات حتى 9 نقاط ترميز كل 115 مللي ثانية. البيانات تجريبية والمقارنة للعرض فقط.')
      : exploreHint(t,selected)} <a href={'#docs/'+['stream','highlight','styles','diagram'][selected]}>{t('View guide','افتح الدليل')} ↗</a></p>
  </>
}
