import test from 'node:test'
import assert from 'node:assert/strict'
import { createDataset } from '@markflowjs/data'
import { polynomial } from '@markflowjs/data/polynomial'
import { tablePage, editCell } from '@markflowjs/data/tables'
import { chartOptions } from '@markflowjs/data/charts'

test('bounded polynomial, derivative and numeric errors',()=>{
  assert.deepEqual(polynomial([-1,0,1],-1,1,2),{ derivative:[0,2], points:[[-1,0],[0,-1],[1,0]] })
  for (const args of [[[Infinity],0,1],[[0],2,1],[[1],0,1,4096],[[0,0,1],0,1e200]])
    assert.throws(()=>polynomial(...args),RangeError)
})

test('group before paging, export only selected rows, reject ambiguous charts',()=>{
  const dataset = createDataset({id:'a',revision:0,columns:{n:{type:'integer'}},
    rows:Array.from({length:10000},(_,i)=>({id:'س'+i,n:i%3}))})
  const page = tablePage(dataset,{search:'س',selected:['س1','س4'],filter:{field:'n',value:1},
    sort:'id',descending:true,group:'n',offset:1,limit:1})
  assert.equal(page.groups.get(1),2)
  assert.deepEqual(JSON.parse(page.json()),[{id:'س1',n:1}])
  assert.throws(()=>tablePage(dataset,{limit:501}))
  assert.equal(chartOptions(dataset.rows,'n','bar'),null)
  assert.equal(chartOptions([{id:'x',n:-1}],'n','pie'),null)
  assert.equal(chartOptions(page.rows,'n','unknown'),null)
  assert.deepEqual(chartOptions(page.rows,'n','bar').series[0].data,[1])
})

test('edits require current revision, valid value and explicit host approval',()=>{
  const original = createDataset({id:'a',revision:3,columns:{n:{type:'integer'}},rows:[{id:'x',n:4}]})
  const edit = {revision:3,id:'x',field:'n',value:9}
  for (const approval of [undefined,()=>false,()=>Promise.resolve(true)])
    assert.equal(editCell(original,edit,approval),original)
  const updated = editCell(original,edit,()=>true)
  assert.equal(updated.rows[0].n,9)
  assert.equal(original.rows[0].n,4)
  assert.equal(editCell(updated,edit,()=>true),updated)
  assert.throws(()=>editCell(original,{...edit,value:'9'},()=>true),TypeError)
})
