// Copy this file to main.jsx in a clean Vite app with the candidate archives.
import React, {useState} from 'react'
import {hydrateRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'
import {applyInput,createDocument,parseDocument} from '@markflowjs/core'
import {Markflow} from '@markflowjs/react'
import {academic,bibliography,technical} from '@markflowjs/react/technical'
import {createExtensions} from '@markflowjs/react/extensions'
import {pageSource,filterRows,importRows,pivot} from '@markflowjs/data/tables'
import {chartOptions} from '@markflowjs/data/charts'
import {Streamdown} from 'streamdown'

import {Hydration} from './hydration.mjs'
const target=document.getElementById('root')
window.recovery=[]
const root=hydrateRoot(target,<Hydration/>,{onRecoverableError:e=>window.recovery.push(e.message)})
const schema={id:'demo',revision:0,columns:{price:{type:'integer'},city:{type:'string'}}}
const feed=pageSource(schema,async ({offset,limit})=>({
  total:10000000,rows:Array.from({length:limit},(_,i)=>({id:String(offset+i),city:'جدة',price:i+1}))
}))
const citations=new Map([['sample','Local example']])
const registry=createExtensions().add({
  id:'app.report',kind:'component',version:1,source:'local',
  parse:input=>Object.keys(input).length?null:{},
  render:(_,ctx)=><button onClick={()=>ctx.request('read')}>Read page</button>
})
const doc=parseDocument('==Report== [@sample]\n\n~~~component\n{"component":"app.report","version":1,"props":{}}\n~~~')
function Example(){
  const [rows,show]=useState([])
  const [history,archive]=useState(false)
  const [live]=useState(()=>registry.scope({allow:['app.report'],onAction:async(id,op)=>{
    if (id!=='app.report'||op!=='read') return
    const page=await feed.read(9999995,5)
    if (page) show(filterRows(importRows(schema,JSON.stringify(page.rows)),[{field:'price',op:'gte',value:4}]))
  }}))
  const scope=history?registry.scope({allow:['app.report'],history:true}):live
  const bars=chartOptions(rows,'price','column')
  return <main dir="rtl">
    <Markflow document={doc} renderText={academic({prefix:'ex',citations})}
      renderBlock={technical({next:scope.props.renderBlock})}/>
    {bibliography(citations,'ex')}
    <button onClick={()=>{live.revoke();feed.cancel();archive(true)}}>History</button>
    {bars && <>
      <table><tbody>{rows.map(r=><tr key={r.id}><td>{r.city}</td><td>{r.price}</td></tr>)}</tbody></table>
      <output>{String(pivot(rows,'city','city','price').get('جدة').get('جدة').sum)}</output>
      <svg viewBox="0 0 40 50">{bars.series[0].data.map((v,i)=>
        <rect key={i} x={20*i} y={50-v*10} width={18} height={v*10}/>)}</svg>
    </>}
  </main>
}
window.example=()=>root.render(<Example/>)
window.protocols=async kind=>{
  const input='[web](https://example.org) [mail](mailto:a@example.org) [local](/docs) [hash](#a) [bad](javascript:alert) [data](data:text/plain,test) [network](//example.org)'
  flushSync(()=>root.render(kind==='Markflow'?<Markflow document={parseDocument(input)}/>:<Streamdown mode="streaming">{input}</Streamdown>))
  await new Promise(requestAnimationFrame)
  return [...target.querySelectorAll('a,button,[role="link"]')].map(a=>[a.textContent,a.getAttribute('href'),a.tagName])
}

// Same prefixes and one DOM commit per tick. The host cancels Streamdown input.
window.trial=async (kind,size,repeats=0)=>{
  const id={messageId:'sample',generation:1}
  let doc=createDocument(id),text='',active=true,elapsed=0
  const startTime=performance.now()
  const tick=async chunk=>{
    await new Promise(requestAnimationFrame)
    const start=performance.now()
    if (kind==='Markflow') {
      doc=applyInput(doc,{...id,seq:doc.seq+1,...(chunk?{kind:'append',text:chunk}:{kind:'cancel'})})
      text=doc.source
    } else if(active) text+=chunk
    if (!chunk) active=false
    flushSync(()=>root.render(<article dir="rtl">{kind==='Markflow'?<Markflow cancelView="markdown" document={doc}/>:
      <Streamdown mode="streaming" isAnimating={active}>{text}</Streamdown>}</article>))
    elapsed+=performance.now()-start
  }
  await tick('مرحبا Tokyo\n\n')
  const leaf=document.querySelector('article p').firstChild
  getSelection().setBaseAndExtent(leaf,0,leaf,5)
  const source=repeats?'مرحبا **world** 👋\n\n- ملف `src/app.ts`\n- 42\n\n~~~ts\nconst gate = 4\n~~~\n\n'.repeat(repeats):'- **item** في `src/a.ts`\n- text\n\n'.repeat(8)
  for(let i=0;i<source.length;i+=size) await tick(source.slice(i,i+size))
  const selection=String(getSelection())
  const items=document.querySelectorAll('article li').length
  await tick('')
  const afterSelection=String(getSelection())
  const before=text
  await tick('LATE')
  await new Promise(requestAnimationFrame)
  return {elapsed,wall:performance.now()-startTime,selection,afterSelection,exact:text==='مرحبا Tokyo\n\n'+source,blocked:text===before&&!document.querySelector('article').textContent.includes('LATE'),
    length:text.length,items,afterCancel:document.querySelectorAll('article li').length,react:React.version}
}
