# Data API

Markflow 0.1.1 · Source snapshot · npm examples pinned to 0.1.0 · [Reference](index.md)

Use `@markflowjs/data` independently of Markdown or React. Keep one selected row set for charts, tables and calculations. Treat units as metadata and convert incompatible units before aggregating.

## Weighted result

[Filter the report](https://hbx12.github.io/Markflow/#experiments/report). Select Riyadh to see 100.00. Try zero orders and display an explanation instead of 0.00. The host draws bars and calls projectRows on the filtered order. Data has no chart renderer.

Save **data.mjs** and run `node data.mjs`. Expect 75.00 from 300 divided by 4. The exported amounts are 200 then 100. Reversing the sort changes the order but preserves the ratio.

**data.mjs**

~~~~js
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
~~~~

## createDataset

Supply a nonempty string id, a nonnegative safe integer revision, columns and rows. Each row requires a unique nonempty string id and all declared fields as strings, safe integers or explicit null according to the schema. id is reserved. Invalid columns, IDs or values throw TypeError. Returns a frozen copy retaining only declared columns and row IDs.

## sortRows

Returns a new array of the same row objects. Ascending by default, nulls last in either direction. Uses JavaScript comparisons. Choose a known field, as the sort does not validate the schema or apply locale collation.

## ratioOfSums

Inputs are nonnegative safe integers. Null in either field marks that row missing. Invalid complete pairs throw TypeError. Branch on status before reading decimal.

- **missing** covers no rows or all rows missing. **partial** reports missing IDs if only some rows lack data. Neither returns a decimal.

- **zero-denominator** preserves totals without division. **ready** returns exact bigint totals and a decimal string rounded half-up once to two places. Convert bigints explicitly before JSON serialization.

## projectRows

Pass a Dataset and explicit fields and rowIds lists. Returns new objects in requested ID order. Ask for id explicitly if needed. Duplicate IDs, empty or duplicate field lists and undeclared fields raise TypeError. Unknown row IDs raise RangeError. An empty row selection returns an empty array. Authorize access before projection.

## TypeScript

**@markflowjs/data · TypeScript**

~~~~ts
export type Column = Readonly<{ type: 'integer' | 'string'; unit?: string }>
export type Row = Readonly<{ id: string } & Record<string, string | number | null>>
export type Dataset = Readonly<{
  id: string
  revision: number
  columns: Readonly<Record<string, Column>>
  rows: readonly Row[]
}>
export type Ratio =
  | { status: 'missing' | 'partial'; missing: string[] }
  | { status: 'zero-denominator'; total: bigint; count: bigint }
  | { status: 'ready'; total: bigint; count: bigint; decimal: string }
export function createDataset(input: Dataset): Dataset
export function sortRows<T extends Row>(rows: readonly T[], field: string, descending?: boolean): T[]
export function ratioOfSums(rows: readonly Row[], numerator: string, denominator: string): Ratio
export function projectRows<K extends string>(dataset: Dataset, options: {
  fields: readonly K[]
  rowIds: readonly string[]
}): Array<Pick<Row, K>>
~~~~
