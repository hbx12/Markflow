import React, {useEffect,useRef} from 'react'
import {init} from 'echarts'
import {chartOptions} from '@markflowjs/data/charts'

export default function ReportChart({rows,kind,t}) {
  const ref = useRef(null)
  const options = chartOptions(rows,'amount',kind)
  useEffect(()=>{
    if (!options) return
    const element = ref.current
    const chart = init(element,null,{renderer:'svg'})
    const observer = new ResizeObserver(()=>chart.resize())
    try {
      chart.setOption({...options,textStyle:{color:getComputedStyle(element).color}})
      observer.observe(element)
    } catch {
      chart.dispose()
      return
    }
    return ()=>{observer.disconnect();chart.dispose()}
  },[options])
  return options ? <div ref={ref} style={{height:260}}/> :
    <p role="status">{t('Use the table for these values.','راجع الجدول لهذه القيم.')}</p>
}
