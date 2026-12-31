import React,{useState} from 'react'
import {sampleReal} from '@markflowjs/data/polynomial'

export default function RealPlot({t}) {
  const [kind,select]=useState('difference')
  const [a,change]=useState(1)
  const [unit,angle]=useState('deg')
  const sine=kind==='sine'
  const min=sine?0:-2,max=sine?60:2
  const {segments,points,hole,excluded,formula}=sampleReal({kind,a,unit},min,max,120)
  const x=n=>200*(n-min)/(max-min)-100
  const scale=Math.max(1,...points.map(([,v])=>Math.abs(v)),hole?Math.abs(hole[1]):0)
  const y=n=>-50*(n/scale)
  return <div data-real-plot="">
    <div className="xp-controls">
      <select dir="ltr" aria-label={t('Real function','الدالة الحقيقية')} value={kind} onChange={e=>select(e.target.value)}>
        <option value="difference">(x²−a²)/(x−a)</option><option value="reciprocal">1/(x−a)</option>
        <option value="rootSquare">√(x²)</option><option value="sine">sin(x)</option>
      </select>
      {excluded!==undefined && <label dir="ltr">a = {a}<input type="range" min="-1.5" max="1.5" step=".25"
        value={a} onChange={e=>change(Number(e.target.value))}/></label>}
      {sine && <select aria-label={t('Angle unit','وحدة الزاوية')} value={unit} onChange={e=>angle(e.target.value)}>
        <option>deg</option><option>rad</option></select>}
    </div>
    <p>{t('Local exploration · real x','استكشاف محلي · س حقيقي')} <bdi dir="ltr">{formula}{excluded!==undefined?' · x ≠ '+excluded:''}</bdi></p>
    <svg viewBox="-110 -60 220 120" role="img" aria-label={formula+' · x ['+min+', '+max+'] · y ±'+scale}>
      <path d={'M-100 0H100M'+x(0)+' -50V50'} stroke="currentColor" opacity=".4"/>
      {segments.map((s,i)=><polyline key={i} points={s.map(([u,v])=>[x(u),y(v)].join(',')).join(' ')}
        fill="none" stroke="currentColor"/>)}
      {hole && <circle cx={x(hole[0])} cy={y(hole[1])} r="2" fill="var(--panel)" stroke="currentColor"/>}
    </svg>
    <table dir="ltr"><thead><tr><th>x</th><th>y</th></tr></thead><tbody>
      {points.filter(([u],i)=>u===excluded||i%30===0).map(([u,v])=><tr key={u}><td>{u}</td>
        <td>{v===null?t('Undefined','غير معرّف'):Number(v.toPrecision(6))}</td></tr>)}
    </tbody></table>
  </div>
}
