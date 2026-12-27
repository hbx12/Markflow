import { createDataset, sortRows, ratioOfSums, projectRows } from '@markflowjs/data'
const sales = createDataset({
  id: 'sales', revision: 1,
  columns: { amount: { type: 'integer', unit: 'SAR' }, orders: { type: 'integer' } },
  rows: [
    { id: 'north', amount: 100, orders: 1 },
    { id: 'south', amount: 200, orders: 3 }
  ]
})
const rows = sortRows(sales.rows, 'orders', true)
const ratio = ratioOfSums(rows, 'amount', 'orders')
if (ratio.status === 'ready') console.log(ratio.decimal)
const rowIds = rows.map(row => row.id)
console.log(JSON.stringify(projectRows(sales, { fields: ['amount'], rowIds })))
