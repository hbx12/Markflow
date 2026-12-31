# Data API

Use `@markflowjs/data` independently of Markdown or React. Keep one selected row set for charts, tables and calculations. Treat units as metadata and convert incompatible units before aggregating.

## Weighted result {#example}

[Filter the report](#experiments/report). Select Riyadh to see 100.00. Try zero orders and display an explanation instead of 0.00. The host draws bars and calls projectRows on the filtered order. Data has no chart renderer.

Save **data.mjs** and run `node data.mjs`. Expect 75.00 from 300 divided by 4. The exported amounts are 200 then 100. Reversing the sort changes the order but preserves the ratio.

{{sample:data.mjs}}

## createDataset {#create}

Supply a nonempty string id, a nonnegative safe integer revision, columns and rows. Each row requires a unique nonempty string id and all declared fields as strings, safe integers or explicit null according to the schema. id is reserved. Invalid columns, IDs or values throw TypeError. Returns a frozen copy retaining only declared columns and row IDs.

## sortRows {#sort}

Returns a new array of the same row objects. Ascending by default, nulls last in either direction. Uses JavaScript comparisons. Choose a known field, as the sort does not validate the schema or apply locale collation.

## ratioOfSums {#ratio}

Inputs are nonnegative safe integers. Null in either field marks that row missing. Invalid complete pairs throw TypeError. Branch on status before reading decimal.

- **missing** covers no rows or all rows missing. **partial** reports missing IDs if only some rows lack data. Neither returns a decimal.

- **zero-denominator** preserves totals without division. **ready** returns exact bigint totals and a decimal string rounded half-up once to two places. Convert bigints explicitly before JSON serialization.

## projectRows {#project}

Pass a Dataset and explicit fields and rowIds lists. Returns new objects in requested ID order. Ask for id explicitly if needed. Duplicate IDs, empty or duplicate field lists and undeclared fields raise TypeError. Unknown row IDs raise RangeError. An empty row selection returns an empty array. Authorize access before projection.

## TypeScript {#types}

{{types:data}}

## Optional projections {#projections}

Candidate only. Import the functions below from `@markflowjs/data/tables`, `@markflowjs/data/charts` and `@markflowjs/data/polynomial` respectively. In [reports](#experiments/report), try `tablePage(dataset,{sort:'amount',limit:20})`. Group counts precede paging. Export the page with json(). Pass its rows to `chartOptions(rows,'amount','bar')` for ECharts 6. Keep the table when options are null. Use only integer data with unique labels, at most 500 rows. No engine is bundled.

In [math](#experiments/math), `polynomial([-1,0,1],-2,2)` samples x²−1 at 101 points and returns derivative coefficients [0,2]. Floating-point arithmetic, ascending powers, degree ≤32, 1–2048 intervals. Invalid ranges and overflows throw RangeError.

Use editCell with the current revision and an explicit host callback. Only literal true accepts the validated local copy. Keep the original to roll back. Invalid cell types throw. Server authorization remains separate.

{{types:data/tables}}

{{types:data/charts}}

{{types:data/polynomial}}
