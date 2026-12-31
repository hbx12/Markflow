import { tablePage } from '@markflowjs/data/tables'
import React, { useState } from 'react'
import { createDocument } from '@markflowjs/core'
import { createInspector } from '@markflowjs/core/inspector'
import { Markflow } from '@markflowjs/react'
import { createExtensions } from '@markflowjs/react/extensions'
import { MessageView, ArchivedMessage, snapshotMessage } from '@markflowjs/react/message'
import { createDataset, ratioOfSums, projectRows } from '@markflowjs/data'
import { Copy } from './ui.jsx'

const WindowTable = React.lazy(()=>import("./WindowTable.jsx"))
const LayoutLab = React.lazy(()=>import("./LayoutLab.jsx").catch(()=>({default:({t})=><p role="status">{t("D3 unavailable","تعذر تحميل D3")}</p>})))
const PlotLab = React.lazy(()=>import("./PlotLab.jsx").catch(()=>({default:({t})=><p role="status">{t("Plotly unavailable","تعذر تحميل Plotly")}</p>})))
const Explorer = React.lazy(()=>import('./ChartExplorer.jsx'))
const Chart = React.lazy(()=>import("./ReportChart.jsx").catch(()=>({default:()=>null})))
const kinds = ['column','bar','line','step','area','scatter','pie','donut','funnel','radial','treemap']

export function Report({text,t}) {
  const [windowed,toggleWindow] = useState(false)
  const [layouts,showLayouts] = useState(false)
  const [plots,load] = useState(false)
  const [explore,open] = useState(false)
  const [kind, choose] = useState('')
  const [filter, select] = useState('')
  const [descending, sort] = useState(true)
  let dataset
  try {
    const rows = JSON.parse(text)
    if (!Array.isArray(rows) || rows.length > 30 ||
      rows.some(row=>![row.amount,row.orders].every(n=>Number.isSafeInteger(n) && n>=0))) throw Error()
    dataset = createDataset({id:'local', revision:1, rows, columns:{
      amount:{type:'integer'}, orders:{type:'integer'},
    }})
  } catch {
    return <p role="alert">{t('Use up to 30 rows, unique text IDs and nonnegative integer amounts and orders.',
      'استخدم حتى ٣٠ صفًا بمعرّفات نصية فريدة ومبالغ وأعداد طلبات صحيحة غير سالبة.')}</p>
  }
  const {rows} = tablePage(dataset,{selected:filter?[filter]:undefined,sort:'amount',descending})
  const result = ratioOfSums(rows,'amount','orders')
  const max = Math.max(1,...rows.map(r=>r.amount))
  const report = projectRows(dataset,{fields:['id','amount','orders'],rowIds:rows.map(r=>r.id)})
  return <>
    <div className="xp-controls">
      <select aria-label={t('Region','المنطقة')} value={filter} onChange={e=>select(e.target.value)}>
        <option value="">{t('All regions','كل المناطق')}</option>
        {dataset.rows.map(r=><option key={r.id} value={r.id}>{r.id}</option>)}
      </select>
      <button onClick={()=>sort(!descending)}>{t('Amount','المبلغ')} {descending?'↓':'↑'}</button>
    </div>
    <label>{t('Amount chart','رسم المبالغ')}
      <select aria-label={t('Chart type','نوع الرسم')} value={kind} onChange={e=>choose(e.target.value)}>
        <option value="">{t('Table only','الجدول فقط')}</option>
        {kinds.map((key,i)=><option key={key} value={key}>{t(key,
          ['أعمدة','أشرطة','خط','درجات','مساحة','نقاط','دائرة','حلقة','قمع','شعاعي','خريطة شجرية'][i])}</option>)}
      </select>
    </label>
    {kind && <React.Suspense fallback={null}><Chart rows={report} kind={kind} t={t}/></React.Suspense>}
    <button type="button" aria-expanded={explore} onClick={()=>open(!explore)}>
      {t('Chart datasets','بيانات الرسوم')}</button>
    {explore && <React.Suspense fallback={null}><Explorer t={t}/></React.Suspense>}
    <button type="button" aria-expanded={plots} onClick={()=>load(!plots)}>{t("Scientific plots","رسوم علمية")} · Plotly</button>
    {plots && <React.Suspense fallback={null}><PlotLab t={t}/></React.Suspense>}
    <button type="button" aria-expanded={layouts} onClick={()=>showLayouts(!layouts)}>{t("Layouts","تخطيطات")} · D3</button>
    {layouts && <React.Suspense fallback={null}><LayoutLab t={t}/></React.Suspense>}
    <button type="button" aria-expanded={windowed} onClick={()=>toggleWindow(!windowed)}>{t("Virtual table","جدول افتراضي")}</button>
    {windowed && <React.Suspense fallback={null}><WindowTable t={t}/></React.Suspense>}
    <div className="xp-metric">
      <small>{t('Average per order','متوسط الطلب')}</small>
      <output>{result.status==='ready'?result.decimal:result.status==='zero-denominator'
        ?t('Undefined · zero orders','غير معرّف · لا طلبات'):t('No rows','لا صفوف')}</output>
    </div>
    <div className="xp-table"><table><thead><tr><th>{t('Region','المنطقة')}</th><th>{t('Amount','المبلغ')}</th><th>{t('Orders','الطلبات')}</th></tr></thead>
      <tbody>{report.map(r=><tr key={r.id}><td dir="auto">{r.id}</td>
        <td>{r.amount}<div className="xp-bar" style={{width:100*r.amount/max+'%'}}/></td><td>{r.orders}</td></tr>)}</tbody>
    </table></div>
    <div className="cap">{t('Filtered JSON','الصفوف المصفاة')}<Copy value={JSON.stringify(report,null,2)} t={t}/></div>
  </>
}

const badge = { kind:'component', id:'trip.gate', source:'local', version:1 }
const base = createExtensions().add({
  ...badge,
  parse: props => Object.keys(props).length===1 && typeof props.gate==='string' && /^[A-Z][0-9]{1,2}$/.test(props.gate)
    ? {gate:props.gate} : null,
  render: ({gate}) => <strong className="xp-gate">{gate}</strong>,
}).add({kind:'icon',id:'trip:plane',version:1,source:'local',render:()=> <span>✈</span>})
const variant = base.replace({...badge,render:({gate})=><mark className="xp-gate">{gate}</mark>})
const compact = variant.replace({kind:'icon',id:'trip:plane',version:1,source:'local',
  render:()=> <span>🛫</span>})
const registries = [base,compact,createExtensions()]

export function Registry({doc,t}) {
  const [mode, change] = useState(0)
  const [history, replay] = useState(false)
  const registry=registries[mode]
  const locale=t('en','ar')
  const scope=React.useMemo(()=>registry.scope({
    allow:registry.capabilities.map(item=>item.id),history,locale,dir:locale==='ar'?'rtl':'ltr',
    aliases:mode===2?{}:{'trip:plane':['plane','طائرة']}
  }),[registry,history,locale,mode])
  return <>
    <div className="xp-controls">{[t('Original','الأصل'),t('Replace','استبدال'),t('Disable','تعطيل')].map((label,i)=>
      <button key={i} aria-pressed={mode===i} onClick={()=>change(i)}>{label}</button>)}</div>
    <p dir="ltr">{registries[mode].capabilities.map(item=>item.id+" v"+item.version).join(" · ")}</p>
    <label><input type="checkbox" checked={history} onChange={e=>replay(e.target.checked)}/>
      {t('Read-only history','سجل للقراءة فقط')}</label>
    <Markflow steps={{locale}} document={doc} {...scope.props}/>
    <p className="note">{t('Only gates like B4 pass. Unrecognized cards remain code.','تُقبل بوابات مثل B4 فقط. تبقى البطاقة غير المعروفة كودًا.')}</p>
  </>
}

// The form receives no Markdown props. Only explicit host gestures reach these transitions.
function Seat({t}) {
  const [seat, choose] = useState('4A')
  const [name, type] = useState('')
  const [phase, set] = useState('idle')
  const pending = phase==='pending'
  const done = phase==='done'
  return <form className="xp-form" onSubmit={e=>{
    e.preventDefault()
    if (name.trim() && !pending && !done) set('pending')
  }}>
    <strong>{t('Local seat','المقعد المحلي')} · {done?seat:'2C'}</strong>
    <label>{t('Test alias','اسم تجريبي')}<input dir="auto" maxLength={24} required disabled={pending||done}
      value={name} onChange={e=>type(e.target.value)}/></label>
    <label>{t('Requested seat','المقعد المطلوب')}<select value={seat} disabled={pending||done}
      onChange={e=>choose(e.target.value)}><option>4A</option><option>6B</option></select></label>
    <p role="status">{{
      idle:t('No request','لا يوجد طلب'), pending:t('Waiting for host review','بانتظار مراجعة التطبيق'),
      rejected:t('Rejected · unchanged','مرفوض · لم يتغير المقعد'), done:t('Approved locally','تمت الموافقة محليًا'),
    }[phase]}</p>
    <div className="xp-controls">
      {!done && !pending && <button disabled={!name.trim()} type="submit">{phase==='rejected'?t('Retry','إعادة المحاولة'):t('Request','طلب')}</button>}
      {pending && <><button type="button" onClick={()=>set('rejected')}>{t('Reject','رفض')}</button>
        <button type="button" onClick={()=>set('done')}>{t('Approve','موافقة')}</button></>}
      {(pending||done) && <button type="button" onClick={()=>set('idle')}>{done?t('Undo','تراجع'):t('Cancel','إلغاء')}</button>}
    </div>
  </form>
}

export function Action({doc,t}) {
  return <><Markflow steps={{locale:t('en','ar')}} document={doc}/><Seat t={t}/></>
}

export function History({text,t}) {
  const [saved, save] = useState(null)
  const [archived, restore] = useState(false)
  const [linked, connect] = useState(true)
  const id = {messageId:'local',generation:1}
  const message = {...id,parts:[
    {id:'p',kind:'text',markdown:text},
    {id:'s',kind:'source',sourceId:'board'},
    {id:'t',kind:'tool',callId:'gate'},
  ]}
  const channels = linked ? {...id,
    sources:new Map([['board',{title:t('Station display','شاشة المحطة')}]]),
    tools:new Map([['gate',{name:t('Gate','البوابة'),state:'complete',summary:'B4'}]]),
  } : undefined
  return <>
    <div className="xp-controls">
      <button disabled={archived} onClick={()=>save(snapshotMessage(message,channels))}>{t('Save','حفظ')}</button>
      <button disabled={archived} aria-pressed={linked} onClick={()=>connect(!linked)}>{t('Channels','القنوات')}</button>
      <button disabled={!saved} onClick={()=>restore(!archived)}>{archived?t('Back to live','العودة للبث'):t('Restore','استعادة')}</button>
    </div>
    <p role="status">{archived?t('Saved view · read only','اللقطة للعرض فقط'):saved?t('Live · snapshot saved','مباشر · محفوظ'):t('Live view','عرض مباشر')}</p>
    {archived?<ArchivedMessage snapshot={saved}/>:<MessageView message={message} channels={channels}/>}
    {saved && <div className="cap">{t('Snapshot JSON','بيانات اللقطة')}<Copy value={JSON.stringify(saved,null,2)} t={t}/></div>}
  </>
}

export function Inspect({text,t}) {
  const [fixed, recover] = useState(false)
  const {doc,log} = React.useMemo(()=>{
    const inspector = createInspector()
    const id = {messageId:'local',generation:1}
    const prefix = [...text].slice(0,4).join('')
    let doc = inspector.applyInput(createDocument(id),{...id,seq:1,kind:'append',text:prefix})
    doc = inspector.applyInput(doc,{...id,seq:3,kind:'append',text:text.slice(prefix.length)})
    if (fixed) {
      doc = inspector.applyInput(doc,{...id,seq:3,kind:'snapshot',text})
      doc = inspector.applyInput(doc,{...id,seq:4,kind:'finish'})
    }
    return {doc,log:inspector.events()}
  },[text,fixed])
  return <>
    <div className="xp-controls"><button onClick={()=>recover(!fixed)}>{fixed?t('Skip again','تجاوز مجددًا'):t('Recover','استعادة')}</button>
      <output>{doc.diagnostic ?? doc.phase} · seq {doc.seq}</output></div>
    <Markflow steps={{locale:t('en','ar')}} document={doc}/>
    <div className="xp-table"><table dir="ltr"><thead><tr><th>{t('Event','الحدث')}</th><th>{t('State','الحالة')}</th><th>ms</th></tr></thead>
      <tbody>{log.map((e,i)=><tr key={i}><td>{e.outcome}</td><td>{e.diagnostic ?? e.phase}</td><td>{e.elapsedMs}</td></tr>)}</tbody>
    </table></div>
  </>
}
