import React, {useEffect,useRef} from 'react'
import {init} from 'echarts'
import {chartOptions} from '@markflowjs/data/charts'

export default function ReportChart({rows,kind,t}) {
  return <Canvas options={chartOptions(rows,'amount',kind)} t={t}/>
}

export function Canvas({options,t}) {
  const ref = useRef(null)
  const [failed,fail] = React.useState(null)
  useEffect(()=>{
    if (!options || !ref.current) return
    const element = ref.current
    const chart = init(element,null,{renderer:'svg'})
    const observer = new ResizeObserver(()=>chart.resize())
    try {
      chart.setOption({...options,textStyle:{color:getComputedStyle(element).color}})
      observer.observe(element)
    } catch {
      chart.dispose()
      fail(options)
      return
    }
    return ()=>{observer.disconnect();chart.dispose()}
  },[options])
  return options && failed!==options ? <div ref={ref} style={{height:260}}/> :
    <p role="status">{t('Cannot render. Check source rows.','تعذر الرسم. تحقق من الصفوف.')}</p>
}
