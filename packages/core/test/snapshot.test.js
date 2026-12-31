import test from 'node:test'
import assert from 'node:assert/strict'
import { assistantSnapshot, createDocument, applyInput } from '@markflowjs/core'

test('cumulative UI message keeps text only and ignores stale or cancelled replies',()=>{
  const id = {messageId:'a',generation:1}
  const initial = createDocument(id)
  const message = {id:'a',role:'assistant',parts:[{type:'text',text:'مرحبا'},{type:'tool-result',text:'ignore'}]}
  assert.equal(assistantSnapshot(initial,1,{...message,id:'b'}),initial)
  assert.equal(assistantSnapshot(initial,0,message),initial)
  const doc = assistantSnapshot(initial,1,message)
  assert.equal(doc.source,'مرحبا')
  message.parts.push({type:'text',text:'Hi'})
  assert.equal(assistantSnapshot(doc,1,message).source,'مرحبا\n\nHi')
  const cancelled = applyInput(doc,{...id,seq:2,kind:'cancel'})
  assert.equal(assistantSnapshot(cancelled,1,message),cancelled)
})
