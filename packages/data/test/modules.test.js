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

import { projectChart } from '@markflowjs/data/charts'
test('reject invalid domains and verify transformations',()=>{
  const one = (kind,data)=>projectChart([{id:'r',...data}],kind,'mf-demo')
  assert.equal(one('candlestick',{low:2,high:3,open:1,close:3}),null)
  assert.equal(one('sankey',{from:2,to:1,value:5}),null)
  assert.equal(one('geoSymbols',{lon:181,lat:50,size:5}),null)
  assert.equal(one('tree',{parent:0}),null)
  assert.equal(one('percent',{a:0,b:0}),null)
  assert.equal(one('constructor',{}),null)
  assert.deepEqual(one('percent',{a:1,b:3}).series.map(s=>s.data[0]),[25,75])
  const rows = [4,2,2,8].map((price,time)=>({id:String(time),price,time,value:price}))
  assert.deepEqual(projectChart(rows,'drawdown').series[0].data,[[0,0],[1,-50],[2,-50],[3,0]])
  assert.deepEqual(projectChart(rows,'ecdf').series[0].data,[[2,0],[2,.5],[4,.75],[8,1]])
})

test('distribution and financial transforms have defined domains',()=>{
  const chart = (kind,rows)=>projectChart(rows.map((r,i)=>({id:'r'+i,...r})),kind)
  const times = [{time:1,event:1},{time:1,event:0},{time:2,event:1}]
  assert.deepEqual(chart('survival',times).series[0].data,[[0,1],[1,1-1/3],[2,0]])
  assert.equal(chart('survival',[{time:1,event:2}]),null)
  assert.equal(chart('kde',[{value:1},{value:1}]),null)
  assert.equal(chart('bump',[{a:1,b:1,c:3}]),null)
  const rows = Array.from({length:20},(_,time)=>({time,price:time+1}))
  assert.equal(chart('bollinger',rows.slice(1)),null)
  assert.deepEqual(chart('bollinger',rows).series[2].data,[[19,10.5]])
  assert.deepEqual(chart('pareto',[{value:1},{value:4}]).series[1].data,[80,100])
  for (const kind of ['column','bar','line','step','area','scatter','pie','donut','funnel','radial','treemap'])
    assert.equal(chartOptions([{id:'invalid',amount:NaN}],'amount',kind),null)
})

import {rowWindow,exportCSV} from '@markflowjs/data/tables'
test('fixed-height window and spreadsheet-safe export',()=>{
  const rows=Array.from({length:50000},(_,i)=>({id:String(i)}))
  const view=rowWindow(rows,{top:40000,height:200,rowHeight:40,overscan:1})
  assert.equal(view.offset,999)
  assert.equal(view.rows.length,7)
  assert.equal(view.after+view.before+7*40,2000000)
  assert.equal(rowWindow(rows,{top:3e6,height:200,rowHeight:40}).rows.at(-1).id,'49999')
  assert.throws(()=>rowWindow(rows,{top:0,height:3,rowHeight:0}))
  assert.equal(exportCSV([{id:'=1',note:'"عربي"',n:-2}],['id','note','n']),
    '"id","note","n"\r\n"\'=1","""عربي""","-2"')
  assert.throws(()=>exportCSV(rows,['absent']))
})

import {measureRows,filterRows,pivot,selectRows,importRows,pageSource} from '@markflowjs/data/tables'
const schema={id:'stock',revision:1,columns:{n:{type:'integer'},city:{type:'string'}}}
const source=Array.from({length:10},(_,i)=>({id:'x'+i,n:i,city:i%2?'جدة':'Tokyo'}))
test('variable height index handles boundaries and does not rescan on scroll',()=>{
  let calls=0
  const index=measureRows(source,r=>{calls++;return r.n%2?60:40})
  assert.equal(index.total,500)
  assert.deepEqual(index.window(40,60,0),{offset:1,rows:[source[1]],before:40,after:400})
  assert.equal(index.window(600,101,0).offset,7)
  assert.equal(index.position(9),440)
  assert.equal(calls,10)
  assert.throws(()=>measureRows(source,()=>0))
  assert.deepEqual(measureRows([],()=>1).window(0,30).rows,[])
})
test('one filtered dataset drives selections, sparse sums and chart',()=>{
  const data=importRows(schema,JSON.stringify(source))
  const rules=[{op:'contains',field:'city',value:'جد'},{op:'gte',field:'n',value:6}]
  const rows=filterRows(data,rules)
  assert.equal(filterRows(data,rules,'any').length,7)
  assert.equal(pivot(rows,'city','city','n').get('جدة').get('جدة').sum,16n)
  assert.deepEqual(chartOptions(rows,'n','line').series[0].data,[7,9])
  assert.throws(()=>filterRows(data,[{op:'contains',field:'constructor',value:''}]))
  let selected=[]
  for (const offset of [0,4]) selected=selectRows(selected,tablePage(data,{offset,limit:2}).rows,true)
  assert.deepEqual(tablePage(data,{selected}).rows.map(r=>r.n),[0,1,4,5])
  assert.deepEqual(selectRows(selected,source.slice(0,2),false),['x4','x5'])
  for (const text of ['[{"id":"a","n":1,"city":"ok","__proto__":1}]','[]x',JSON.stringify([source[0],source[0]])])
    assert.throws(()=>importRows(schema,text))
})
test('ten million virtual records, bounded reads, stale success and cancellation',async()=>{
  const pending=[]
  let generated=0
  const pages=pageSource(schema,({offset,limit,signal})=>new Promise((resolve,reject)=>{
    pending.push({signal,reject,done:()=>resolve({total:10000000,rows:Array.from({length:limit},(_,i)=>{
      generated++
      return {id:String(offset+i),city:'جدة',n:i}
    })})})
  }))
  const stale=pages.read(0,5), last=pages.read(9999995,5)
  assert(pending[0].signal.aborted)
  pending[1].done()
  assert.equal((await last).rows.at(-1).id,'9999999')
  pending[0].done()
  assert.equal(await stale,null)
  const cancelled=pages.read(10,5)
  pages.cancel()
  pending[2].reject(Error('delayed'))
  assert.equal(await cancelled,null)
  assert.equal(generated,10)
  await assert.rejects(pages.read(0,501))
  await assert.rejects(pageSource(schema,async()=>({total:2,rows:[]})).read(0,2))
})

import {anchoredTop} from '@markflowjs/data/tables'
test('resize compensates preceding rows and clamps within a shrinking anchor',()=>{
  const before=measureRows(source,()=>40)
  const after=measureRows(source,r=>r.n<3?60:r.n===3?10:40)
  assert.equal(anchoredTop(before,after,124,100),184)
  assert.equal(anchoredTop(before,after,147,100),189)
  assert.throws(()=>anchoredTop(before,measureRows([...source].reverse(),()=>40),124,100))
})

import {sampleReal} from '@markflowjs/data/polynomial'
test('real domains keep holes and split curves even between samples',()=>{
  const plot=sampleReal({kind:'difference',a:1},-2,2,7)
  assert.equal(plot.formula,'x + 1')
  assert.deepEqual(plot.hole,[1,2])
  assert.deepEqual(plot.points.find(([x])=>x===1),[1,null])
  assert.equal(plot.segments.length,2)
  const pole=sampleReal({kind:'reciprocal',a:0.3},-1,1,6)
  assert(pole.segments[0].every(([x,y])=>x<.3&&y<0))
  assert(pole.segments[1].every(([x,y])=>x>.3&&y>0))
  assert.equal(sampleReal({kind:'rootSquare'},-3,3).points[0][1],3)
  for(const [unit,value] of [['deg',.5],['rad',Math.sin(30)]])
    assert(Math.abs(sampleReal({kind:'sine',unit},30,40).points[0][1]-value)<1e-12)
  assert.throws(()=>sampleReal({kind:'sine'},-1,2))
  assert.throws(()=>sampleReal({kind:'rootSquare'},0,1,2049))
})
