import { createDataset, sortRows } from './index.js'

export function tablePage(dataset, { search = '', filter, group, sort, descending, selected,
  offset = 0, limit = 100 } = {}) {
  const fields = ['id', ...Object.keys(dataset.columns)]
  for (const key of [filter?.field,group,sort])
    if (key !== undefined && !fields.includes(key)) throw RangeError('Unknown field')
  if (!Number.isSafeInteger(offset) || offset < 0 || !Number.isInteger(limit) ||
      limit < 1 || limit > 500 || typeof search !== 'string' || search.length > 256)
    throw RangeError('Invalid page')
  const ids = selected && new Set(selected)
  const needle = search.toLowerCase()
  let rows = dataset.rows.filter(row => (!ids || ids.has(row.id)) &&
    (!filter || row[filter.field] === filter.value) &&
    (!needle || fields.some(key => String(row[key] ?? '').toLowerCase().includes(needle))))
  if (sort) rows = sortRows(rows,sort,descending)
  const groups = new Map()
  if (group) for (const row of rows) groups.set(row[group],(groups.get(row[group]) ?? 0)+1)
  const page = rows.slice(offset,offset+limit)
  return { total:rows.length, groups, rows:page, json:()=>JSON.stringify(page) }
}

// Construct a new local revision only after explicit synchronous host approval.
// The caller still owns persistence and any server-side authorization.
export function editCell(dataset, { revision, id, field, value }, approve) {
  if (revision !== dataset.revision || !Object.hasOwn(dataset.columns,field) ||
      !dataset.rows.some(row => row.id === id) || typeof approve !== 'function')
    return dataset
  const candidate = createDataset({
    ...dataset, revision:revision+1,
    rows:dataset.rows.map(row=>row.id === id ? {...row,[field]:value} : row)
  })
  return approve(dataset,candidate) === true ? candidate : dataset
}
