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

// Fixed-height virtualization over a host-owned, already filtered and sorted view.
export function rowWindow(rows,{top,height,rowHeight,overscan=3}) {
  if (!Array.isArray(rows)||![top,height,rowHeight].every(Number.isFinite)||top<0||height<=0||
      rowHeight<1||height>1000*rowHeight||!Number.isSafeInteger(overscan)||overscan<0||overscan>100||
      !Number.isSafeInteger(Math.ceil(rows.length*rowHeight))) throw RangeError('Invalid viewport')
  const size=rows.length*rowHeight
  const start=Math.min(top,Math.max(0,size-height))
  const offset=Math.max(0,Math.floor(start/rowHeight)-overscan)
  const end=Math.min(rows.length,Math.ceil((start+height)/rowHeight)+overscan)
  return {offset,before:offset*rowHeight,after:size-end*rowHeight,rows:rows.slice(offset,end)}
}

// Text cells with formula prefixes get an apostrophe. Prefer JSON for lossless exchange.
export function exportCSV(rows,fields) {
  if (!Array.isArray(rows)||rows.length>100000||!Array.isArray(fields)||!fields.length||
      fields.length>128||new Set(fields).size!==fields.length||![...fields].every(k=>typeof k==='string'&&k))
    throw RangeError('Invalid CSV selection')
  let remaining=4000000
  function cell(value) {
    if (value!==null && typeof value!=='string' && !Number.isSafeInteger(value)) throw TypeError('Invalid cell')
    const text=String(value??'')
    const prefix=typeof value==='string'&&/^(?:\s*[=+@\-]|[\t\r\n])/.test(text)?"'":''
    if (text.length>remaining) throw RangeError('CSV limit')
    const result='"'+prefix+text.replaceAll('"','""')+'"'
    remaining-=result.length+1
    if (remaining<0) throw RangeError('CSV limit')
    return result
  }
  const output=[fields.map(cell).join(',')]
  for (const row of rows) {
    remaining--
    output.push(fields.map(field=>{
      if (!Object.hasOwn(row,field)) throw TypeError('Missing cell')
      return cell(row[field])
    }).join(','))
  }
  return output.join('\r\n')
}
