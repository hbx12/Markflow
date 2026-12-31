import {init,registerMap} from 'echarts'
import {chartRegistry,projectChart} from '@markflowjs/data/charts'
import assert from 'node:assert/strict'
import {sample,region} from './chartSamples.js'

registerMap('mf-demo',region)
const kinds = new Set()
for (const {kind,fields} of chartRegistry()) {
  assert(!kinds.has(kind))
  kinds.add(kind)
  const rows = sample(kind,fields)
  const options = projectChart(rows,kind,'mf-demo')
  assert(options,kind)
  assert.equal(projectChart([{...rows[0],[fields[0]]:NaN}],kind,'mf-demo'),null,kind)
  assert.equal(projectChart([...rows,rows[0]],kind,'mf-demo'),null,kind)
  const chart = init(null,null,{renderer:'svg',ssr:true,width:640,height:400})
  try {
    chart.setOption(options)
    const model = chart.getModel().getSeries()[0]
    assert(model.getData().count()>0,kind)
    const group = chart.getViewOfSeriesModel(model).group
    let marks = 0
    group.traverse(el=>{if (!el.isGroup && !el.ignore && !el.invisible && el.type!=='text') marks++})
    const svg = chart.renderToSVGString()
    if (kind==="choropleth") assert.equal(new Set(svg.match(/fill="rgb[^"]+"/g)).size,4)
    assert(marks && !/NaN|Infinity/.test(svg),kind)
    console.log(kind,model.subType,marks)
  } finally { chart.dispose() }
}
assert.equal(kinds.size,53)

import {calculate} from '@markflowjs/data/math'
import {det,inv,unit,derivative} from 'mathjs'
const run = input=>calculate({det,inv,unit,derivative},input)
assert.equal(run({op:'convert',value:1,from:'km',to:'m'}),1000)
assert.equal(run({op:'convert',value:1,from:'km',to:'kg'}),null)
assert.equal(run({op:'convert',value:-1,from:'K',to:'degC'}),null)
assert.equal(run({op:'inverse',matrix:[[1,2],[2,4]]}),null)
assert.equal(run({op:'inverse',matrix:[[1,2]]}),null)
assert.deepEqual(run({op:'inverse',matrix:[[2,0],[0,4]]}),[[.5,-0],[-0,.25]])
assert.equal(run({op:'differentiate',expression:'sin(x)+x^2'}),'cos(x) + 2 * x')
for (const expression of ['x^99','sqrt(-1)','f(x)=x','x;2','x+'.repeat(20)+'x'])
  assert.equal(run({op:'differentiate',expression}),null)

import {plotRegistry,plotSpec} from '@markflowjs/data/plots'
import {tuples} from './plotSamples.js'
for (const {kind} of plotRegistry()) {
  const rows=tuples(kind)
  assert(plotSpec(rows,kind)?.data.length,kind)
  assert.equal(plotSpec([...rows,[Infinity]],kind),null)
  assert.equal(plotSpec([],kind),null)
}
assert.equal(plotSpec([[0,0,1],[0,0,2],[1,1,1],[1,0,1]],'surface'),null)
assert.equal(plotSpec([[1,5,4,2,3]],'ohlc'),null)
assert.equal(plotSpec([[0,1,1]],'cohort'),null)
assert.equal(plotSpec(tuples('cohort'),'cohort').data[0].z[0][1],.78)
assert.equal(plotSpec(tuples('surface'),'surface').data[0].z[1][0],1)
assert.equal(plotSpec(tuples('correlation'),'correlation').data[0].z[0][0],1)
assert.deepEqual(plotSpec(tuples('mesh'),'mesh').data[0].k,[2,5])
console.log('Tuple shapes:',plotRegistry().length)
assert.deepEqual(plotSpec(tuples('renko'),'renko').data[0].base,[20,21,22,23,23,22,21,20,20,21])
assert.deepEqual(plotSpec(tuples('pointFigure'),'pointFigure').data[0].x,[0,0,0,0,1,1,1,1,1,2,2,2])
assert.equal(plotSpec([[1,.00001],[100,.00001]],'renko'),null)

import {engine,layoutInput} from './layoutExamples.js'
import {layoutMarks,layoutRegistry} from '@markflowjs/data/layouts'
const registry=layoutRegistry()
assert.equal(registry.length,19)
for (const {kind} of registry) {
  const rows=layoutInput(kind)
  const marks=layoutMarks(engine,rows,kind)
  assert(marks?.length,kind)
  assert.equal(layoutMarks(engine,[[]],kind),null)
  assert.equal(layoutMarks(engine,[...rows,[NaN]],kind),null)
  console.log(kind,marks.length)
}
assert.equal(layoutMarks(engine,[[1,2,3]],'venn'),null)
assert.equal(layoutMarks(engine,[[-1,1],[0,2],[0,0]],'dendrogram'),null)
assert.equal(layoutMarks(engine,layoutInput('upset'),'upset')[0].label,'110: 2')
assert.equal(layoutMarks(engine,layoutInput('geoHex'),'geoHex').reduce((sum,m)=>sum+Number(m.label),0),96)
assert.equal(layoutMarks(engine,layoutInput('flame'),'flame')[0].label,'0 12')

import {multiply,lusolve,fraction,std} from 'mathjs'
const math = request=>calculate({det,inv,multiply,lusolve,fraction,std},request)
assert.deepEqual(math({op:'solve',matrix:[[2,1],[1,1]],rhs:[5,3]}),[[2],[1]])
assert.equal(math({op:'solve',matrix:[[2,2],[1,1]],rhs:[5,3]}),null)
assert.deepEqual(math({op:'multiply',matrix:[[1,2],[3,4]],right:[[0,1],[1,0]]}),[[2,1],[4,3]])
assert.equal(math({op:'integral',coefficients:[0,0,1],min:0,max:3}),9)
assert.equal(math({op:'fraction',numerator:42,denominator:56}),'3/4')
assert.equal(math({op:'fraction',numerator:1,denominator:0}),null)
assert.equal(math({op:'deviation',values:[1,2,3],population:false}),1)
assert.equal(math({op:'deviation',values:[1,2,3],population:true}),Math.sqrt(2/3))

const allKinds = ['column','bar','line','step','area','scatter','pie','donut','funnel','radial','treemap',
  ...kinds,...plotRegistry().map(r=>r.kind),...registry.map(r=>r.kind)]
assert.equal(allKinds.length,136)
assert.equal(new Set(allKinds).size,136)
const coefficients=plotSpec([[1,3,1],[2,2,0],[3,1,1]],'correlation').data[0].z
assert.equal(coefficients[0][1],-1)
assert.equal(coefficients[0][2],0)
assert.equal(plotSpec([[1,3,1],[1,2,0],[1,1,1]],'correlation'),null)
assert.deepEqual(projectChart([{id:'a',lon:5.25,lat:8},{id:'b',lon:5.75,lat:8.5}],
  'clusters','mf-demo').series[0].data[0].value,[5.5,8.25,2])
