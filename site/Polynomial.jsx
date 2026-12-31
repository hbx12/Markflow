import React, {useState} from 'react'
import {polynomial} from '@markflowjs/data/polynomial'

export default function Polynomial({t}) {
  const [text,set] = useState('[-1,0,1]')
  let result
  try { result = polynomial(JSON.parse(text),-2,2) } catch { /* Report invalid coefficients below. */ }
  const scale = result && Math.max(1,...result.points.map(([,y])=>Math.abs(y)))
  return <details>
    <summary>{t('Plot a polynomial','ارسم دالة كثيرة الحدود')}</summary>
    <label>{t('Coefficients, constant first','المعاملات بدءًا بالثابت')}
      <input dir="ltr" maxLength={512} value={text} onChange={e=>set(e.target.value)}/></label>
    {result ? <>
      <p dir="ltr">{t('Derivative coefficients','معاملات المشتقة')} {JSON.stringify(result.derivative)}</p>
      <svg viewBox="-110 -60 220 120" role="img" aria-label={t('Polynomial','كثيرة الحدود')+' x ∈ [−2,2], y ±'+scale}>
        <path d="M-100 0H100M0 -50V50" stroke="currentColor" opacity=".35"/>
        <polyline points={result.points.map(([x,y])=>[50*x,-(y/scale)*50].join(',')).join(' ')}
          fill="none" stroke="currentColor"/>
      </svg>
    </> : <p role="alert">{t('Use 1–33 finite coefficients and check the range.','استخدم من ١ إلى ٣٣ معاملًا محدودًا وتحقق من المجال.')}</p>}
  </details>
}
