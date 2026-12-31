import React, {useState} from 'react'
import {polynomial} from '@markflowjs/data/polynomial'

export default function Polynomial({t}) {
  const [text,set] = useState('[-1,0,1]')
  const [left,setLeft] = useState('-2')
  const [right,setRight] = useState('2')
  const [slope,toggle] = useState(false)
  const min=Number(left), max=Number(right)
  let result, derivative
  try {
    if (left && right && Math.max(Math.abs(min),Math.abs(max))<=1e6) {
      result=polynomial(JSON.parse(text),min,max)
      if (slope) derivative=polynomial(result.derivative,min,max)
    }
  } catch { result=null }
  const scale=result && Math.max(1,...[...result.points,...(derivative?.points??[])].map(([,y])=>Math.abs(y)))
  const position=x=>200*((x-min)/(max-min))-100
  const points=series=>series.points.map(([x,y])=>[position(x),-(y/scale)*50].join(',')).join(' ')
  return <details>
    <summary>{t('Plot a polynomial','ارسم دالة كثيرة الحدود')}</summary>
    <label>{t('Coefficients, constant first','المعاملات بدءًا بالثابت')}
      <input dir="ltr" maxLength={512} value={text} onChange={e=>set(e.target.value)}/></label>
    <div className="xp-controls">
      <label>{t('Minimum x','بداية المجال')} <input type="number" step="any" dir="ltr" value={left} onChange={e=>setLeft(e.target.value)}/></label>
      <label>{t('Maximum x','نهاية المجال')} <input type="number" step="any" dir="ltr" value={right} onChange={e=>setRight(e.target.value)}/></label>
      <label><input type="checkbox" checked={slope} onChange={e=>toggle(e.target.checked)}/>
        {t('Derivative (dashed)','المشتقة بخط متقطع')}</label>
    </div>
    {result ? <>
      <p dir="ltr">{t('Derivative coefficients','معاملات المشتقة')} {JSON.stringify(result.derivative)}</p>
      <svg viewBox="-110 -60 220 120" role="img" aria-label={t('Polynomial','كثيرة الحدود')+' x ∈ ['+min+','+max+'], y ±'+scale}>
        <path d={'M-100 0H100'+(min<=0&&max>=0?'M'+position(0)+' -50V50':'')} stroke="currentColor" opacity=".35"/>
        <polyline points={points(result)} fill="none" stroke="currentColor"/>
        {derivative && <polyline points={points(derivative)} fill="none" stroke="currentColor" strokeDasharray="3 2"/>}
      </svg>
    </> : <p role="alert">{t('Use 1–33 finite coefficients and increasing limits within ±1,000,000.','استخدم ١ إلى ٣٣ معاملًا محدودًا ومجالًا متزايدًا بين سالب مليون ومليون.')}</p>}
  </details>
}
