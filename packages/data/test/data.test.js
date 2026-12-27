import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createDataset, projectRows, ratioOfSums, sortRows } from '@markflowjs/data'

const input = {
  id: 'example', revision: 2,
  columns: { value: { type: 'integer' }, units: { type: 'integer' } },
  rows: [
    { id: '001', value: 10, units: 2, private: 'hidden' },
    { id: '002', value: 2, units: 1 },
    { id: '003', value: null, units: null },
    { id: '004', value: 0, units: 0 },
  ],
}
const { rows } = createDataset(input)
const ratio = records => ratioOfSums(records, 'value', 'units')

test('the dataset preserves string IDs, projects declared columns and freezes rows', () => {
  assert.deepEqual(rows[0], { id: '001', value: 10, units: 2 })
  assert.throws(() => { rows[0].value = 42 }, TypeError)
  assert.throws(() => createDataset({ ...input, rows: [rows[0], rows[0]] }), /unique/)
  assert.throws(() => createDataset({ ...input, rows: [{ ...rows[0], units: '5' }] }), /units/)
})

test('numeric sort is stable, non-mutating and places missing values last', () => {
  assert.deepEqual(sortRows(rows, 'value').map(r => r.value), [0, 2, 10, null])
  assert.deepEqual(sortRows(rows, 'value', true).map(r => r.value), [10, 2, 0, null])
  assert.deepEqual(rows.map(r => r.value), [10, 2, null, 0])
})

test('ratio uses exact sums, including large totals and half-way rounding', () => {
  assert.deepEqual(ratio(rows.slice(0, 2)), { status: 'ready', total: 12n, count: 3n, decimal: '4.00' })
  assert.equal(ratio([{ value: 201, units: 200 }]).decimal, '1.01')
  assert.equal(ratio([{ value: Number.MAX_SAFE_INTEGER, units: 1 }, rows[1]]).total, 9007199254740993n)
  assert.throws(() => ratio([{ value: -1, units: 2 }]), /non-negative/)
})

test('partial input never yields a confirmed total, zero orders are distinct from missing', () => {
  assert.deepEqual(ratio(rows), { status: 'partial', missing: ['003'] })
  assert.equal(ratio([]).status, 'missing')
  assert.equal(ratio([rows[2]]).status, 'missing')
  assert.equal(ratio([rows[3]]).status, 'zero-denominator')
  assert.equal(ratio([{ value: 0, units: 1 }]).decimal, '0.00')
})

test('export requires explicit fields and rows, even for declared private columns', () => {
  const dataset = createDataset({
    ...input, columns: { ...input.columns, private: { type: 'string' } },
    rows: input.rows.map(row => ({ ...row, private: 'do not export' })),
  })
  assert.deepEqual(projectRows(dataset, { fields: ['value'], rowIds: ['003', '001'] }),
    [{ value: null }, { value: 10 }])
  assert.deepEqual(projectRows(dataset, { fields: ['id'], rowIds: [] }), [])
  for (const fields of [undefined, [], ['unknown'], ['id', 'id'], ['toString']]) {
    assert.throws(() => projectRows(dataset, { fields, rowIds: ['001'] }), TypeError)
  }
  for (const rowIds of [undefined, ['stale'], ['001', '001']]) {
    assert.throws(() => projectRows(dataset, { fields: ['id'], rowIds }))
  }
})
