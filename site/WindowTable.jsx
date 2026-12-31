import React,{useMemo,useRef,useState,useLayoutEffect} from 'react'
import {createDataset,sortRows} from '@markflowjs/data'
import {anchoredTop,measureRows,exportCSV,tablePage,filterRows,pivot,selectRows} from '@markflowjs/data/tables'
import {Copy} from './ui.jsx'

const size=row=>row.n%3===0?56:40
export default function WindowTable({t}) {
  const dataset=useMemo(()=>createDataset({id:'sample',revision:1,
    columns:{group:{type:'string'},score:{type:'integer'},n:{type:'integer'},period:{type:'string'}},
    rows:Array.from({length:10000},(_,i)=>({id:'R'+(i+1),group:'ABC'[i%3],score:i%101,n:i,period:'Q'+(1+i%2)}))}),[])
  const [top,scroll]=useState(0)
  const [search,query]=useState('')
  const [group,filter]=useState('')
  const [desc,sort]=useState(false)
  const [selected,select]=useState([])
  const [active,focus]=useState(0)
  const ref=useRef(null)
  const pending=useRef(false)
  function reset(){scroll(0);focus(0);ref.current.scrollTop=0}
  const rows=useMemo(()=>sortRows(filterRows(dataset,[
    {field:'id',op:'contains',value:search},...(group?[{field:'group',op:'eq',value:group}]:[])
  ]),'score',desc),[dataset,group,search,desc])
  const [heights,resize]=useState(()=>new Map())
  const index=useMemo(()=>measureRows(rows,row=>heights.get(row.id)??size(row)),[rows,heights])
  const previous=useRef(null)
  useLayoutEffect(()=>{
    const node=ref.current
    const last=previous.current
    previous.current={index,rows}
    if (last?.rows===rows && last.index!==index) {
      node.scrollTop=anchoredTop(last.index,index,node.scrollTop,200)
      scroll(node.scrollTop)
    }
    if (typeof ResizeObserver==='undefined') return
    const observer=new ResizeObserver(entries=>{
      const changes=[]
      for (const {target} of entries) {
        const row=rows[Number(target.getAttribute('aria-rowindex'))-1]
        const height=target.getBoundingClientRect().height
        if (row && height>=1 && height<=100000 && (heights.get(row.id)??size(row))!==height)
          changes.push([row.id,height])
      }
      if (changes.length) resize(old=>new Map([...old,...changes]))
    })
    node.querySelectorAll('[role=row]').forEach(row=>observer.observe(row))
    return ()=>observer.disconnect()
  },[index,rows,top,heights])
  const view=index.window(top,200)
  const groups=useMemo(()=>tablePage(dataset,{group:'group',limit:1}).groups,[dataset])
  const totals=useMemo(()=>pivot(rows,'group','period','score'),[rows])
  const ids=useMemo(()=>new Set(selected),[selected])
  const csv=useMemo(()=>exportCSV(ids.size?rows.filter(r=>ids.has(r.id)):rows,['id','group','period','score']),[rows,ids])
  function move(e,i) {
    const target=index.move(i,e.key,200)
    if (target===null) return
    e.preventDefault()
    pending.current=true
    ref.current.scrollTop=index.position(target)
    scroll(ref.current.scrollTop)
    focus(target)
  }
  useLayoutEffect(()=>{
    if (pending.current) {
      ref.current.querySelector('[aria-rowindex="'+(active+1)+'"] input')?.focus({preventScroll:true})
      pending.current=false
    }
  })
  const current=Math.min(view.offset+view.rows.length-1,Math.max(view.offset,active))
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
      {ids.size>0 && <button type="button" onClick={()=>select([])}>{t('Clear selection','مسح التحديد')} ({ids.size})</button>}
      {ids.size?t('Selected matches CSV','المطابق المحدد CSV'):'CSV'} <Copy value={csv} t={t}/>
    </div>
    <details><summary>{t('Sum by group and quarter','المجموع حسب المجموعة والربع')}</summary>
      {[...totals].map(([name,cols])=><p key={name} dir="ltr">{name} · {[...cols].map(([q,c])=>q+' '+c.sum).join(' / ')}</p>)}
    </details>
    <div ref={ref} role="region" tabIndex={0} aria-label={t('Scrollable rows','صفوف قابلة للتمرير')}
      style={{height:200,overflow:'auto',overflowAnchor:'none'}} onScroll={e=>scroll(e.currentTarget.scrollTop)}>
      <div role="table" aria-rowcount={rows.length} style={{paddingTop:view.before,paddingBottom:view.after}}>
        {view.rows.map((r,i)=><div role="row" aria-rowindex={view.offset+i+1} key={r.id} style={{minHeight:size(r),height:"auto"}}>
          <span role="cell"><label><input type="checkbox" checked={ids.has(r.id)} tabIndex={current===view.offset+i?0:-1}
            onKeyDown={e=>move(e,view.offset+i)} onFocus={()=>focus(view.offset+i)}
            onChange={e=>select(selectRows(selected,[r],e.target.checked))}/><bdi>{r.id}</bdi></label></span>
          <span role="cell"><bdi>{r.group} {r.period}</bdi></span><span role="cell">{r.score}</span>
        </div>)}
      </div>
    </div>
  </div>
}
