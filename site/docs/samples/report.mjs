import { createDataset, ratioOfSums } from '@markflowjs/data'
import { filterRows, tablePage, exportCSV } from '@markflowjs/data/tables'
import { chartOptions } from '@markflowjs/data/charts'
import { plotSpec } from '@markflowjs/data/plots'
import { sampleReal } from '@markflowjs/data/polynomial'

const sales = createDataset({ id:'sales', revision:1,
  columns:{ amount:{type:'integer'}, orders:{type:'integer'} },
  rows:[{id:'A',amount:100,orders:1},{id:'B',amount:200,orders:3},{id:'C',amount:50,orders:0}]
})
const rows = filterRows(sales,[{field:'orders',op:'gte',value:1}])
const page = tablePage({...sales, rows},{limit:10})
const ratio = ratioOfSums(rows,'amount','orders')
console.log(ratio.status === 'ready' ? ratio.decimal : ratio.status)
console.log(exportCSV(page.rows,['id','amount']))
const options = chartOptions(rows,'amount','bar')
console.log(options?.series[0].data ?? 'Use table')
const plot = plotSpec([[0,0,0],[1,1,2],[2,3,4]],'line3d')
console.log(plot?.data[0].type ?? 'Use tuples')
console.log(sampleReal({kind:'difference',a:1},-2,2).segments.length)
