# @markflowjs/data

Install in your application:

```sh
npm install --save-exact @markflowjs/data@0.2.0
```

If your registry does not yet list 0.2.0, [pack the matching source](https://github.com/hbx12/Markflow/blob/main/reference/preview.md) or stay on 0.1.1 with its bundled declarations. Keep all installed Markflow packages at the same version.

Try report.mjs with the tables, charts, plots and polynomial entries. Rendering engines remain optional host dependencies.

A dependency-free ESM library for sharing immutable rows between tables, charts and calculations. Run `npm ci` and `npm test` in the source checkout under `packages/data`.

```js
import { createDataset, ratioOfSums, sortRows, projectRows } from '@markflowjs/data'

const data = createDataset({
  id: 'shop',
  revision: 1,
  columns: {
    revenue: { type: 'integer', unit: 'SAR' },
    orders: { type: 'integer' },
  },
  rows: [
    { id: '001', revenue: 15, orders: 3 },
    { id: '002', revenue: 5, orders: 1 },
  ],
})
const rows = sortRows(data.rows, 'orders')
console.log(ratioOfSums(rows, 'revenue', 'orders').decimal) // 5.00
console.log(projectRows(data, { fields: ['id', 'revenue'], rowIds: ['002', '001'] }))
```

- `createDataset` copies only declared fields and the unique string ID. IDs preserve leading zeros. Represent missing values with `null`.
- `sortRows` returns a new array. Pass `true` as the third argument for descending order. Missing values sort last in either direction.
- `ratioOfSums` accepts non-negative safe integers in consistent units, uses BigInt for exact sums and rounds half up to two decimal places once. On success, `ready` includes BigInt values for `total` and `count`, plus a display string in `decimal`.
- `partial` indicates some missing rows. `missing` indicates that all rows are missing or the input is empty. Both return missing IDs without a confirmed total. `zero-denominator` indicates complete data with a zero divisor.
- `projectRows` returns only requested fields, in the requested row order. Include `id` explicitly to export it. An empty ID list returns no rows. Unknown or duplicate IDs and undeclared fields are rejected.

Choose the public projection before computing export summaries. Keep private data off the client even when it is excluded from exports.

[API and examples](https://github.com/hbx12/Markflow/blob/main/reference/data.md) · [Repository](https://github.com/hbx12/Markflow) · [Security](https://github.com/hbx12/Markflow/blob/main/SECURITY.md)
