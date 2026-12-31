import { calculate } from '@markflowjs/data/math'
import { layoutMarks } from '@markflowjs/data/layouts'
import { chartOptions } from '@markflowjs/data/charts'

const math = await import('mathjs')
const answer = calculate(math,{op:'solve',matrix:[[2,1],[1,1]],rhs:[5,3]})
console.log(JSON.stringify(answer))
const d3 = await import('d3')
const {hexbin} = await import('d3-hexbin')
const marks = layoutMarks({...d3,hexbin},[[-1,0],[0,4],[0,8]],'packing')
console.log(marks?.length ?? 'Use tuples')
const rows = [{id:'A',amount:100},{id:'B',amount:200}]
const options = chartOptions(rows,'amount','bar')
if (options) {
  const {init} = await import('echarts')
  const chart = init(null,null,{renderer:'svg',ssr:true,width:480,height:240})
  try {
    chart.setOption(options)
    console.log(chart.renderToSVGString().includes('<path'))
  } finally {
    chart.dispose()
  }
} else console.log(rows)
