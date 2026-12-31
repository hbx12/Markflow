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
    assert(marks && !/NaN|Infinity/.test(svg),kind)
    console.log(kind,model.subType,marks)
  } finally { chart.dispose() }
}
assert.equal(kinds.size,48)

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
