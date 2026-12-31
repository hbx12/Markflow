import React,{useState} from 'react'
import {multiply,lusolve,fraction,std,det,inv,derivative,unit} from 'mathjs'
import {calculate} from '@markflowjs/data/math'

const examples = [
  {op:'differentiate',expression:'sin(x) + x^2'},
  {op:'inverse',matrix:[[2,0],[0,4]]},
  {op:'determinant',matrix:[[2,1],[3,4]]},
  {op:'convert',value:5,from:'km',to:'m'},
  {op:'solve',matrix:[[2,1],[1,1]],rhs:[5,3]},
  {op:'multiply',matrix:[[1,2],[3,4]],right:[[0,1],[1,0]]},
  {op:'integral',coefficients:[0,0,1],min:0,max:3},
  {op:'fraction',numerator:42,denominator:56},
  {op:'deviation',values:[1,2,3],population:false}
]
export default function Calculator({t}) {
  const [input,edit] = useState(JSON.stringify(examples[0]))
  let answer
  let error=t('Invalid request or domain','مدخل أو مجال غير صالح')
  const engine={multiply,lusolve,fraction,std,det,inv,unit,derivative}
  try {
    const request=JSON.parse(input)
    answer=calculate(engine,request)
    if (request.op==='inverse' && answer===null &&
        calculate(engine,{op:'determinant',matrix:request.matrix})===0)
      error=t('Zero determinant: no inverse','المحدد صفر، لا يوجد معكوس')
    if (request.op==='multiply' && request.matrix?.length!==request.right?.length)
      error=t('Use equal square dimensions','استخدم مصفوفتين مربعتين بالأبعاد نفسها')
  } catch { answer=null }
  return <div className="xp-calc">
    <div className="xp-controls">{examples.map(({op},i)=>
      <button type="button" key={op} onClick={()=>edit(JSON.stringify(examples[i]))}>
        {t(['Derivative','Inverse','Determinant','Convert','Solve','Product','Integral','Fraction','Deviation'][i],['مشتقة','معكوس','محدد','تحويل','حل النظام','ضرب','تكامل','كسر','الانحراف'][i])}
      </button>)}</div>
    <textarea aria-label={t('Calculation JSON','بيانات الحساب')} dir="ltr" maxLength={1024}
      value={input} onChange={e=>edit(e.target.value)}/>
    <output dir="auto">{answer===null?error:
      typeof answer==='string'?answer:JSON.stringify(answer)}</output>
  </div>
}
