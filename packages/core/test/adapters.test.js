import test from 'node:test'
import assert from 'node:assert/strict'
import { assistantParts, textSurface, textCard, runView, openText } from '@markflowjs/core/adapters'

test('cumulative snapshots cannot rewind text or authorize tool/source values',()=>{
  const r=assistantParts({messageId:'m',generation:3})
  const msg=parts=>({id:'m',role:'assistant',parts})
  const parts=[{type:'text',text:'أ'},{type:'dynamic-tool',toolCallId:'c',output:'ignore'},
    {type:'source-url',sourceId:'s',url:'ignore'},{type:'text',text:'B'}]
  const full=r.update(3,2,msg(parts))
  assert.deepEqual(full.parts.map(p=>p.kind),['text','tool','source','text'])
  assert(!JSON.stringify(full).includes('ignore'))
  assert(Object.isFrozen(full.parts[0]))
  for (const args of [[3,1,msg(parts)],[2,3,msg(parts)],[3,3,msg(parts.slice(0,2))],
      [3,4,msg([{type:'text',text:'other'}])],[3,5,msg([{type:'text',text:'a'.repeat(262145)}])]]) {
    assert.equal(r.update(...args),full)
  }
  assert.deepEqual(r.update(3,6,msg([...parts,parts[1]])).parts,full.parts)
  r.close()
  const last=r.read()
  assert.equal(r.update(3,7,msg([...parts,{type:'text',text:'late'}])),last)
})

test('partial or unknown patch keeps the last complete card, compiler sees only trusted shape',()=>{
  let count=0
  const card=textCard(()=>{count++; return {push(){},getResult:()=>({elements:{card:{props:{text:'B4'}}}})}})
  card.push('{"op":"add","path":"/root","value":"card"}\n')
  const frame=JSON.stringify({op:'add',path:'/elements/card',value:{type:'Text',props:{text:'B4'},children:[]}})
  assert.equal(card.push(frame),null)
  assert.equal(card.push('\n'),'B4')
  assert.equal(card.push('{"op":"replace","path":"/other","value":"wrong"}\n{'),'B4')
  card.close()
  assert.equal(card.push('}\n'),'B4')
  assert.equal(count,1)
  assert.equal(openText('root = Other("x")\n',()=>{count++}),null)
  assert.equal(openText('root = Text(variable)\n',()=>{count++}),null)
  assert.equal(count,1)
})

test('one bound surface, deletion is terminal even on repeated create',()=>{
  const s=textSurface('a','catalog')
  const send=(key,props={})=>s.update({version:'v0.9.1',[key]:{surfaceId:'a',...props}})
  const bind=()=>{
    send('createSurface',{catalogId:'catalog'})
    send('updateComponents',{components:[{id:'root',component:'Text',text:{path:'/label'}}]})
  }
  const data={path:'/label',value:'B4'}
  assert.equal(send('updateDataModel',data),null)
  bind()
  assert.equal(send('updateDataModel',data),'B4')
  assert.equal(send('updateDataModel',{...data,surfaceId:'b',value:'bad'}),'B4')
  assert.equal(send('deleteSurface'),null)
  bind()
  assert.equal(send('updateDataModel',data),null)
})

test('AG-UI binds transport, thread and message; cancellation is terminal',()=>{
  const run=runView('r','m')
  const event={type:'RUN_STARTED',runId:'r',threadId:'t'}
  run.update('r',1,event)
  run.update('r',2,{type:'TEXT_MESSAGE_START',messageId:'m',role:'assistant'})
  const chunk={type:'TEXT_MESSAGE_CONTENT',messageId:'m',delta:'ع'}
  const view=run.update('r',3,chunk)
  assert.equal(view.markdown,'ع')
  assert.equal(run.update('r',3,chunk),view)
  assert.equal(run.update('old',4,chunk),view)
  assert.equal(run.update('r',4,{...chunk,messageId:'other'}),view)
  run.close()
  assert.equal(run.update('r',5,chunk).phase,'cancelled')
})

test('reject malformed or oversized data and never choose a dynamic component',()=>{
  let attempts=0
  const card=textCard(()=>{attempts++})
  card.push('x'.repeat(16385))
  assert.equal(card.push('{"op":"add","path":"/root","value":"card"}\n'),null)
  assert.equal(openText('root = Text("safe")\n',()=>{
    attempts++
    return {push:()=>({root:{typeName:'Text',props:{text:'safe'},hasDynamicProps:true},meta:{errors:[]}})}
  }),null)
  assert.equal(attempts,1)
})
