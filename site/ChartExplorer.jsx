import React,{useState} from 'react'
import {chartRegistry,projectChart} from '@markflowjs/data/charts'
import {registerMap} from 'echarts'
import {region,sample} from './chartSamples.js'
import {Canvas} from './ReportChart.jsx'

const catalog = chartRegistry()
registerMap('mf-demo',region)
const seed = entry=>JSON.stringify(sample(entry.kind,entry.fields),null,2)

export default function ChartExplorer({t}) {
  const [entry,set] = useState(catalog[0])
  const [text,edit] = useState(()=>seed(entry))
  let options
  try { options = projectChart(JSON.parse(text),entry.kind,'mf-demo') } catch { options = null }
  return <div className="xp-lab">
    <label>{t('Dataset shape','بنية البيانات')}
      <select dir="ltr" value={entry.kind} onChange={event=>{
        const item = catalog.find(row=>row.kind===event.target.value)
        set(item)
        edit(seed(item))
      }}>{catalog.map(row=><option key={row.kind}>{row.kind}</option>)}</select>
    </label>
    <p>{t('Independent synthetic examples. The map is a test rectangle.','أمثلة اصطناعية مستقلة. الخريطة مستطيل تجريبي.')}</p>
    <textarea dir="ltr" aria-label={t('Chart JSON','بيانات الرسم')} value={text} maxLength={32000}
      onChange={event=>edit(event.target.value)}/>
    <button type="button" onClick={()=>edit(seed(entry))}>{t('Reset rows','استعادة الصفوف')}</button>
    <Canvas key={entry.kind} options={options} t={t}/>
  </div>
}
