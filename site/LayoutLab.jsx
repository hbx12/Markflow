import React,{useState} from 'react'
import {layoutRegistry,layoutMarks} from '@markflowjs/data/layouts'
import {engine,layoutInput} from './layoutExamples.js'

const entries=layoutRegistry()
export default function LayoutLab({t}) {
  const [kind,choose]=useState('streamgraph')
  const [text,edit]=useState(()=>JSON.stringify(layoutInput(kind)))
  let marks
  try {marks=layoutMarks(engine,JSON.parse(text),kind)} catch { marks=null }
  return <div className="xp-lab">
    <select aria-label={t('Layout type','نوع التخطيط')} dir="ltr" value={kind} onChange={e=>{
      choose(e.target.value)
      edit(JSON.stringify(layoutInput(e.target.value)))
    }}>{entries.map(row=><option key={row.kind}>{row.kind}</option>)}</select>
    <p dir="ltr">{entries.find(row=>row.kind===kind).fields.join(' · ')}</p>
    <textarea dir="ltr" aria-label={t('Layout tuples','صفوف التخطيط')} maxLength={32000}
      onChange={event=>edit(event.target.value)} value={text}/>
    {marks?<svg role="img" viewBox="0 0 400 240" aria-label={kind} data-layout={kind}>
      {marks.map(({path,tone,filled,label},i)=>{
        const color=engine.interpolateTurbo(.12+.76*Math.min(1,tone))
        return <path key={i} d={path} stroke={filled?'var(--panel)':color} strokeWidth={filled?.6:2}
          fill={filled?color:'none'} fillOpacity={kind==='venn'?.65:1}><title>{label}</title></path>
      })}
    </svg>:<p role="status">{t('Invalid data. Check field order and ranges.','تحقق من ترتيب الحقول وحدودها.')}</p>}
  </div>
}
