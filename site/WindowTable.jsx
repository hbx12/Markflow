import React,{useMemo,useRef,useState} from 'react'
import {createDataset,sortRows} from '@markflowjs/data'
import {rowWindow,exportCSV,tablePage} from '@markflowjs/data/tables'
import {Copy} from './ui.jsx'

export default function WindowTable({t}) {
  const dataset=useMemo(()=>createDataset({id:'sample',revision:1,
    columns:{group:{type:'string'},score:{type:'integer'}},
    rows:Array.from({length:10000},(_,i)=>({id:'R'+(i+1),group:'ABC'[i%3],score:i%101}))}),[])
  const [top,scroll]=useState(0)
  const [search,query]=useState('')
  const [group,filter]=useState('')
  const [desc,sort]=useState(false)
  const ref=useRef(null)
  function reset(){scroll(0);ref.current.scrollTop=0}
  const rows=useMemo(()=>sortRows(dataset.rows.filter(r=>(!group||r.group===group)&&
    r.id.toLowerCase().includes(search.toLowerCase())),'score',desc),[dataset,group,search,desc])
  const view=rowWindow(rows,{top,height:200,rowHeight:40})
  const groups=useMemo(()=>tablePage(dataset,{group:'group',limit:1}).groups,[dataset])
  const csv=useMemo(()=>exportCSV(rows,['id','group','score']),[rows])
  return <div className="xp-window">
    <div className="xp-controls">
      <input aria-label={t('Find ID','ابحث بالمعرّف')} placeholder="R123" maxLength={20} value={search}
        onChange={e=>{query(e.target.value);reset()}}/>
      <select aria-label={t('Group','المجموعة')} value={group} onChange={e=>{filter(e.target.value);reset()}}>
        <option value="">{t('All','الكل')}</option>
        {[...groups].map(([g,n])=><option value={g} key={g}>{g} ({n})</option>)}
      </select>
      <button type="button" onClick={()=>{sort(!desc);reset()}}>{t('Score','النتيجة')} {desc?'↓':'↑'}</button>
      <span>{rows.length} / 10000</span>
      CSV <Copy value={csv} t={t}/>
    </div>
    <div ref={ref} role="region" tabIndex={0} aria-label={t('Scrollable rows','صفوف قابلة للتمرير')}
      style={{height:200,overflow:'auto',overflowAnchor:'none'}} onScroll={e=>scroll(e.currentTarget.scrollTop)}>
      <div role="table" aria-rowcount={rows.length} style={{paddingTop:view.before,paddingBottom:view.after}}>
        {view.rows.map((r,i)=><div role="row" aria-rowindex={view.offset+i+1} key={r.id}>
          <span role="cell">{r.id}</span><span role="cell">{r.group}</span><span role="cell">{r.score}</span>
        </div>)}
      </div>
    </div>
  </div>
}
