import React,{useEffect,useRef,useState} from 'react'
import Plotly from 'plotly.js-dist-min'
import {plotRegistry,plotSpec} from '@markflowjs/data/plots'
import {tuples} from './plotSamples.js'

const entries = plotRegistry()
function Plot({spec,t}) {
  const ref = useRef(null)
  const [failed,set] = useState(false)
  useEffect(()=>{
    if (!spec) return
    const node = ref.current
    let active = true
    const theme = getComputedStyle(node)
    const layout = {margin:{l:40,r:25,t:24,b:40},font:{color:theme.color},
      paper_bgcolor:'transparent',plot_bgcolor:'transparent',showlegend:false,...spec.layout}
    for (const shape of layout.shapes??[]) shape.line={color:theme.color}
    Promise.resolve().then(()=>active && Plotly.newPlot(node,spec.data,layout,
      {displayModeBar:false,responsive:true,scrollZoom:false})).then(()=>{
      if (!active) return
      if (node.querySelector('.no-webgl') || !node._fullData?.length) throw Error()
      node.dataset.rendered = 'true'
    }).catch(()=>{if (active) set(true)})
    return ()=>{active=false;Plotly.purge(node)}
  },[spec])
  return !spec||failed?<p role="status">{t('Check the rows or browser graphics support.','تحقق من الصفوف أو دعم الرسوم في المتصفح.')}</p>:
    <div ref={ref} dir="ltr" style={{height:300}}/>
}

export default function PlotLab({t}) {
  const [kind,choose] = useState('surface')
  const [text,edit] = useState(()=>JSON.stringify(tuples(kind)))
  let spec
  try {spec=plotSpec(JSON.parse(text),kind)} catch {spec=null}
  return <div className="xp-lab">
    <select aria-label={t('Plot type','نوع المخطط')} dir="ltr" value={kind} onChange={e=>{
      choose(e.target.value)
      edit(JSON.stringify(tuples(e.target.value)))
    }}>{entries.map(r=><option key={r.kind}>{r.kind}</option>)}</select>
    <p dir="ltr">{entries.find(entry=>entry.kind===kind).fields.join(' · ')}</p>
    <textarea dir="ltr" aria-label={t('Numeric tuples','الصفوف الرقمية')} maxLength={32000} value={text}
      onChange={e=>edit(e.target.value)}/>
    <Plot key={kind+':'+text} spec={spec} t={t}/>
  </div>
}
