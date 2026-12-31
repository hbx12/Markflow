# Data API

Markflow 0.2.0-rc.0 · Unpublished source · npm starters use 0.1.0 · [Reference](index.md)

Use `@markflowjs/data` independently of Markdown or React. Keep one selected row set for charts, tables and calculations. Treat units as metadata and convert incompatible units before aggregating.

[Run the table and chart sample](preview.md#tables-and-plots) · unpublished 0.2.0-rc.0 archives only.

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

## Optional projections

Candidate only. Import the functions below from `@markflowjs/data/tables`, `@markflowjs/data/charts` and `@markflowjs/data/polynomial` respectively. In [reports](https://hbx12.github.io/Markflow/#experiments/report), try `tablePage(dataset,{sort:'amount',limit:20})`. Group counts precede paging. Export the page with json(). Pass its rows to `chartOptions(rows,'amount','bar')` for ECharts 6. Keep the table when options are null. Use only integer data with unique labels, at most 500 rows. No engine is bundled.

In [math](https://hbx12.github.io/Markflow/#experiments/math), `polynomial([-1,0,1],-2,2)` samples x²−1 at 101 points and returns derivative coefficients [0,2]. Floating-point arithmetic, ascending powers, degree ≤32, 1–2048 intervals. Invalid ranges and overflows throw RangeError. Edit both domain limits within ±1,000,000 and enable the dashed derivative to compare curves at the same scale.

Use editCell with the current revision and an explicit host callback. Only literal true accepts the validated local copy. Keep the original to roll back. Invalid cell types throw. Server authorization remains separate.

**@markflowjs/data/tables · TypeScript**

~~~~ts
import type { Dataset, Row } from './index.js'
export function tablePage(dataset: Dataset, options?: {
  search?: string
  filter?: { field:string, value:Row[string] }
  group?: string
  sort?: string
  descending?: boolean
  selected?: readonly string[]
  offset?: number
  limit?: number
}): { total:number, groups:Map<Row[string],number>, rows:Row[], json:()=>string }
export function editCell(dataset: Dataset, change: {
  revision:number, id:string, field:string, value:Row[string]
}, approve: (original:Dataset, candidate:Dataset) => boolean): Dataset
export function rowWindow<T extends Row>(rows: readonly T[], options: {
  top:number; height:number; rowHeight:number; overscan?:number
}): {offset:number; before:number; after:number; rows:T[]}
export function exportCSV(rows:readonly Row[], fields:readonly string[]): string

export function measureRows<T extends Row>(rows:readonly T[], measure:(row:T)=>number): {
  total:number
  position(index:number):number
  move(index:number,key:string,height:number):number|null
  window(top:number,height:number,overscan?:number):{offset:number; before:number; after:number; rows:T[]}
}
export function filterRows(dataset:Dataset,rules:readonly {
  field:string; op:'eq'|'contains'|'gte'|'lte'; value:Row[string]
}[],match?:'all'|'any'):Row[]
export function pivot(rows:readonly Row[], rowKey:string,columnKey:string,measure:string):
  Map<Row[string],Map<Row[string],{sum:bigint;count:number}>>
export function selectRows(previous:readonly string[],page:readonly Row[],checked:boolean):string[]
export function importRows(schema:Omit<Dataset,'rows'>,text:string):Dataset
export function pageSource(schema:Omit<Dataset,'rows'>,load:(request:{
  offset:number;limit:number;signal:AbortSignal
})=>Promise<{total:number;rows:readonly Row[]}>):{
  read(offset:number,limit:number):Promise<{offset:number;total:number;rows:readonly Row[]}|null>
  cancel():void
}
export function anchoredTop(previous:ReturnType<typeof measureRows>,next:ReturnType<typeof measureRows>,
  top:number,height:number):number
~~~~

**@markflowjs/data/charts · TypeScript**

~~~~ts
import type { Row } from './index.js'
export type ChartKind = 'column'|'bar'|'line'|'step'|'area'|'scatter'|'pie'|'donut'|'funnel'|'radial'|'treemap'
export function chartOptions(rows: readonly Row[], field: string, kind: ChartKind): Record<string,unknown> | null
export function chartRegistry(): {kind:string, fields:string[]}[]
export function projectChart(input:readonly Row[], kind:string, mapName?:string): Record<string,unknown> | null
~~~~

**@markflowjs/data/plots · TypeScript**

~~~~ts
export function plotRegistry(): {kind:string, fields:string[]}[]
export function plotSpec(rows: readonly (readonly number[])[], kind:string): {
  data:Record<string,unknown>[]
  layout:Record<string,unknown>
} | null
~~~~

**@markflowjs/data/layouts · TypeScript**

~~~~ts
export type Mark = {path:string, tone:number, filled:boolean, label:string}
export function layoutRegistry(): {kind:string,fields:string[]}[]
export function layoutMarks(d3:object, rows:readonly (readonly number[])[], kind:string): Mark[] | null
~~~~

**@markflowjs/data/polynomial · TypeScript**

~~~~ts
export function polynomial(coefficients: readonly number[], min: number, max: number, steps?: number): {
  derivative: number[]
  points: [number,number][]
}
export type RealModel = {kind:'difference'|'reciprocal';a:number} | {kind:'rootSquare'} | {kind:'sine';unit:'deg'|'rad'}
export function sampleReal(model:RealModel,min:number,max:number,steps?:number):{
  formula:string;excluded:number|undefined;hole:[number,number]|undefined
  segments:[number,number][][];points:[number,number|null][]
}
~~~~

## Structured charts

In [reports](https://hbx12.github.io/Markflow/#experiments/report) open Chart datasets. The 53 structured shapes are independent of the amount chart. Use `chartRegistry()` for required numeric fields and pass up to 500 rows with unique string IDs to `projectChart(rows, kind)` from `@markflowjs/data/charts`. Pass valid options to ECharts 6. Retain the source table on null. For example `projectChart([{id:'Q1',open:2,close:4,low:1,high:6}],'candlestick')`. IDs label ordered categories. Times and yields require strictly increasing coordinates.

Trees use zero-based parent indexes with root −1 and parents before children. Sunburst internal values must be zero. Network endpoints are integers 0–63. Directed acyclic and Sankey links must increase in index. Geo routes and proportional symbols require the third argument, a host-registered map name starting with mf-. Never fetch a map specified by Markdown. The demo uses synthetic coordinates.

## Constrained calculation

In [math](https://hbx12.github.io/Markflow/#experiments/math) open Calculator. Import calculate from `@markflowjs/data/math` and det, inv, derivative and unit from mathjs 15.1.1 installed by your app. Call `calculate({det,inv,derivative,unit},{op:'differentiate',expression:'sin(x)+x^2'})` for cos(x) + 2 * x. Use at most eight additive terms from sin(x), cos(x), exp(x), integer constants and monomials through degree 12. Square matrices are limited to 8×8. Conversion supports mm, cm, m, km, g, kg, ms, s, min, h, K, degC and degF. Unsupported operations, invalid dimensions and failed inverses return null. The engine is a trusted host dependency.

**@markflowjs/data/math · TypeScript**

~~~~ts
export type Calculation =
  | {op:'multiply', matrix:number[][], right:number[][]}
  | {op:'solve', matrix:number[][], rhs:number[]}
  | {op:'integral', coefficients:number[], min:number, max:number}
  | {op:'fraction', numerator:number, denominator:number}
  | {op:'deviation', values:number[], population:boolean}
  | {op:'convert', value:number, from:string, to:string}
  | {op:'inverse'|'determinant', matrix:number[][]}
  | {op:'differentiate', expression:string}
export interface MathEngine {
  multiply?(a:number[][],b:number[][]):unknown
  lusolve?(a:number[][],b:number[]):unknown
  fraction?(a:number,b:number):{toFraction():string}
  std?(values:number[],normalization:'uncorrected'|'unbiased'):unknown
  unit(value:number, from:string): { toNumber(to:string):number }
  det(matrix:number[][]): unknown
  inv(matrix:number[][]): unknown
  derivative(expression:string, variable:string): { toString():string }
}
export function calculate(engine:MathEngine, request:Calculation): string | number | number[][] | null
~~~~

## Statistical assumptions

Rows are observations unless the schema explicitly asks for summaries. Supply contiguous equal-width bins to histogram and ordered five-number summaries to box. ECDF retains tied observations. KDE uses a Gaussian kernel and bandwidth 1.06 × sample SD × n^−0.2. Q–Q pairs sorted samples of equal size. P–P compares empirical CDFs at pooled values. Agreement shows paired means and differences with sample limits ±1.96 SD about the mean difference. Survival uses Kaplan–Meier with event 1 and censoring 0, including ties. Use for exploration, with no inference of significance.

Bollinger bands use 20 prices and two population standard deviations. Drawdown is percent below the running peak. Depth requires sorted positive prices, bids before asks and one positive quantity per level. The phase trace expects paired states in traversal order. Progress and gauge accept 0–100. Bump expects three distinct ranks per observation. Route coordinates are longitude then latitude.

## Scientific plots and layouts

In [Reports](https://hbx12.github.io/Markflow/#experiments/report) edit numeric tuples in the Plotly or D3 panel. Keep the input available when the result is null or graphics fail. Load engines in the host only when needed. Never merge user-provided options into the result.

- Import `plotRegistry` and `plotSpec` from `@markflowjs/data/plots`. Read each kind's fields in order. Pass up to 256 tuples, for example `plotSpec([[0,0,0],[1,1,2],[2,3,4]],'line3d')`. Give data and layout to Plotly.js 3.3.1 in a mounted container. Purge on unmount. 3D requires WebGL.
- Import `layoutRegistry` and `layoutMarks` from `@markflowjs/data/layouts`. With d3 7.9.0 and hexbin from d3-hexbin 0.2.2, call `layoutMarks({...d3,hexbin},[[-1,0],[0,4],[0,8]],'packing')`. Render path strings as SVG path d attributes in a 400 × 240 viewBox. Choose colors from tone and filled. Limit input to 128 tuples.

## Virtual rows and export

In the virtual table scroll through 10,000 rows. After filtering and sorting, call `rowWindow(rows,{top:scrollTop,height:200,rowHeight:40})` from `@markflowjs/data/tables`. Use before and after as pixel padding around the fixed-height slice. Overscan defaults to three rows per side. Use `exportCSV(rows,['id','score'])` on the full filtered result. Formula-like strings get a leading apostrophe. Use JSON for lossless transfer. Invalid cells or missing fields throw. Export at most 100,000 rows, 128 fields and roughly four million characters.

## More calculations

Extend the trusted mathjs backend with multiply, lusolve, fraction and std. Use `calculate(engine,{op:'solve',matrix:[[2,1],[1,1]],rhs:[5,3]})` for [[2],[1]]. Singular systems return null. Multiply equally sized square matrices with op multiply and right. For 3/4 pass op fraction with numerator 42 and denominator 56. Deviation takes 2–4096 values and a population boolean. For the integral of x² from zero to three pass `{op:'integral',coefficients:[0,0,1],min:0,max:3}` to get 9. Coefficients are constant first, up to degree 32.

## Measured rows and paging

From the candidate tables entry, build `const index = measureRows(rows, row => row.height)` using known positive pixel heights. Rebuild after sort, filtering or measurement changes. Construction costs O(n) for up to a million rows. Use `index.window(scrollTop,200)` with before and after spacing. Move with `index.move(i,event.key,200)` and scroll to `index.position(next)` before focusing the mounted row. Null means unhandled. Try Home, End, arrows, Page Down and Space on a checkbox in the Reports virtual table. The host controls layout and focus.

Use `filterRows(dataset,[{field:'price',op:'gte',value:4}],'all')` to obtain one row set for the table, chartOptions and `pivot(rows,'city','quarter','price')`. Use up to 32 conditions, all or any, with eq, contains, gte or lte. Pivot returns nested Maps with exact bigint sums and counts excluding nulls. Update stable IDs via `selectRows(ids,page.rows,true)` across pages. Clear IDs when the dataset changes.

Import an array of JSON rows via `importRows(schema,text)`. Supply id, revision and columns yourself. Reject extra or missing fields. Limit input to four million characters and 100,000 rows. CSV is export only.

Use `const pages = pageSource(schema,load)` where load receives offset, limit and AbortSignal as properties of one object. Return a promise of total and the exact requested slice, shortened at the end. Each `await pages.read(0,50)` supersedes earlier requests. Superseded reads return null. Current failures reject. Call `pages.cancel()` on disposal. Limit reads to 500 rows. Enforce permissions, byte limits, stable ordering and snapshot consistency on your server.

## Reading position and domains

For a fixed row order, collect measured heights by ID with ResizeObserver. Rebuild measureRows once per batch. After applying the new padding, set scrollTop to `anchoredTop(previous,next,top,height)` from the tables entry. The target is the same first visible row and pixel offset, clamped to its new height and the available scroll range. Reset when the order changes.

In the polynomial entry, `sampleReal({kind:'difference',a:1},-2,2)` simplifies (x²−1)/(x−1) to x+1 over real x excluding 1. Its points include [1,null]. Draw each of the two segments separately and mark the hole [1,2]. The reciprocal model splits at a pole without a hole marker. rootSquare returns |x|. Sine requires deg or rad. Try `sampleReal({kind:'sine',unit:'deg'},30,31).points[0]`. Expect approximately [30,0.5]. Use 2–2048 intervals and finite bounds and parameters within ±1,000,000. Invalid requests throw. These explicit models do not discover singularities of arbitrary expressions.

Open Calculator in the math experiment to edit the parameter without changing the source. To edit a separate TeX draft, import FormulaEditor from the React math entry and pass the trusted engine, controlled source, onChange, label and invalidLabel. Copy the controlled string. Input above 512 characters or invalid TeX falls back to text. SSR keeps source until hydration.
