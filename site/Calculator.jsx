import React,{useState} from 'react'
import {det,inv,derivative,unit} from 'mathjs'
import {calculate} from '@markflowjs/data/math'

const examples = [
  {op:'differentiate',expression:'sin(x) + x^2'},
  {op:'inverse',matrix:[[2,0],[0,4]]},
  {op:'determinant',matrix:[[2,1],[3,4]]},
  {op:'convert',value:5,from:'km',to:'m'}
]
export default function Calculator({t}) {
  const [input,edit] = useState(JSON.stringify(examples[0]))
  let answer
  try { answer = calculate({det,inv,unit,derivative},JSON.parse(input)) } catch { answer = null }
  return <div className="xp-calc">
    <div className="xp-controls">{examples.map(({op},i)=>
      <button type="button" key={op} onClick={()=>edit(JSON.stringify(examples[i]))}>
        {t(['Derivative','Inverse','Determinant','Convert'][i],['مشتقة','معكوس','محدد','تحويل'][i])}
      </button>)}</div>
    <textarea aria-label={t('Calculation JSON','بيانات الحساب')} dir="ltr" maxLength={1024}
      value={input} onChange={e=>edit(e.target.value)}/>
    <output dir="auto">{answer===null?t('Invalid request or domain','مدخل أو مجال غير صالح'):
      typeof answer==='string'?answer:JSON.stringify(answer)}</output>
  </div>
}
