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

// Build once after sorting or resizing. Bounds use binary search on prefix heights.
export function measureRows(rows, measure) {
  if (!Array.isArray(rows) || rows.length>1000000) throw RangeError('Invalid row count')
  const items=rows.slice()
  const offsets=[0]
  for (const row of items) {
    const size=measure(row)
    if (!Number.isFinite(size)||size<1||size>100000) throw RangeError('Invalid row height')
    offsets.push(offsets.at(-1)+size)
  }
  const total=offsets.at(-1)
  function bound(value,inclusive) {
    let lo=0,hi=offsets.length
    while (lo<hi) {
      const mid=(lo+hi)>>>1
      if (offsets[mid]<value || inclusive && offsets[mid]===value) lo=mid+1
      else hi=mid
    }
    return lo
  }
  return {
    total,
    position(index) {
      if (!Number.isInteger(index)||index<0||index>=items.length) throw RangeError('Invalid row')
      return offsets[index]
    },
    move(index,key,height) {
      if (!items.length) return null
      if (!Number.isInteger(index)||index<0||index>=items.length||!Number.isFinite(height)||height<=0)
        throw RangeError('Invalid navigation')
      const last=items.length-1
      switch(key) {
        case 'Home': return 0
        case 'End': return last
        case 'ArrowUp': return Math.max(0,index-1)
        case 'ArrowDown': return Math.min(last,index+1)
        case 'PageDown': return Math.min(last,Math.max(index+1,bound(offsets[index]+height,true)-1))
        case 'PageUp': return Math.max(0,Math.min(index-1,bound(offsets[index]-height,true)-1))
        default:return null
      }
    },
    window(top,height,overscan=3) {
      if (!Number.isFinite(top)||top<0||!Number.isFinite(height)||height<=0||
          !Number.isInteger(overscan)||overscan<0||overscan>100) throw RangeError('Invalid viewport')
      const start=Math.min(top,Math.max(0,total-height))
      const offset=Math.max(0,bound(start,true)-1-overscan)
      const end=Math.min(items.length,bound(start+height,false)+overscan)
      return {offset,before:offsets[offset],after:total-offsets[end],rows:items.slice(offset,end)}
    }
  }
}

export function filterRows(dataset, rules, match='all') {
  if (!['any','all'].includes(match)||!Array.isArray(rules)||rules.length>32) throw RangeError('Invalid filter')
  const tests=Array.from(rules,({field,op,value})=>{
    if (field!=='id'&&!Object.hasOwn(dataset.columns,field)) throw RangeError('Unknown field')
    const numeric=field!=='id' && dataset.columns[field].type==='integer'
    if (op==='eq' && (value===null||(numeric?Number.isSafeInteger(value):typeof value==='string')))
      return row=>row[field]===value
    if (!numeric && op==='contains' && typeof value==='string' && value.length<=256) {
      const needle=value.toLowerCase()
      return row=>row[field]?.toLowerCase().includes(needle)
    }
    if (numeric && Number.isSafeInteger(value) && ['gte','lte'].includes(op))
      return row=>row[field]!==null && (op==='gte'?row[field]>=value:row[field]<=value)
    throw TypeError('Invalid comparison')
  })
  return dataset.rows.filter(row=>!tests.length || (match==='any'?tests.some(t=>t(row)):tests.every(t=>t(row))))
}

// Sparse pivot. Missing measures contribute neither zero nor an observation.
export function pivot(rows, rowKey, columnKey, measure) {
  const result=new Map()
  for (const row of rows) {
    if (![rowKey,columnKey,measure].every(k=>Object.hasOwn(row,k))) throw TypeError('Missing field')
    if (row[measure]===null) continue
    if (!Number.isSafeInteger(row[measure])) throw TypeError('Expected integer')
    const group=result.get(row[rowKey])??new Map()
    const cell=group.get(row[columnKey])??{sum:0n,count:0}
    cell.sum+=BigInt(row[measure])
    cell.count++
    group.set(row[columnKey],cell)
    result.set(row[rowKey],group)
  }
  return result
}

export function selectRows(previous, page, checked) {
  if (typeof checked!=='boolean') throw TypeError('Expected checkbox state')
  const ids=new Set(previous)
  for (const {id} of page) {
    if (typeof id!=='string'||!id) throw TypeError('Invalid ID')
    if (checked) ids.add(id)
    else ids.delete(id)
  }
  return [...ids]
}

// Schema and identity come from the host, never from uploaded content.
function validatePage(schema,rows,limit) {
  const fields=['id',...Object.keys(schema.columns)]
  if (!Array.isArray(rows)||rows.length>limit||fields.length>128) throw RangeError('Invalid rows')
  for (const row of rows) {
    if (!row||typeof row!=='object'||Array.isArray(row)||Object.keys(row).length!==fields.length||
        !fields.every(k=>Object.hasOwn(row,k))) throw TypeError('Unexpected fields')
  }
  return createDataset({...schema,rows})
}

export function importRows(schema,text) {
  if (typeof text!=='string'||text.length>4000000) throw RangeError('Invalid JSON input')
  return validatePage(schema,JSON.parse(text),100000)
}

export function pageSource(schema,load) {
  const model=createDataset({...schema,rows:[]})
  let current
  function cancel() {
    const old=current
    current=undefined
    old?.abort()
  }
  async function read(offset,limit) {
    if (!Number.isSafeInteger(offset)||offset<0||!Number.isInteger(limit)||limit<1||limit>500)
      throw RangeError('Invalid page')
    const request=new AbortController()
    const old=current
    current=request
    old?.abort()
    try {
      if (request!==current) return null
      const page=await load({offset,limit,signal:request.signal})
      if (request!==current) return null
      const {total,rows}=page
      if (!Number.isSafeInteger(total)||total<0||!Array.isArray(rows)||
          rows.length!==Math.min(limit,Math.max(0,total-offset))) throw RangeError('Inconsistent total')
      return {offset,total,rows:validatePage(model,rows,limit).rows}
    } catch (error) {
      if (request===current) throw error
      return null
    } finally {
      if (request===current) current=undefined
    }
  }
  return {read,cancel}
}

// Use only for the same rows in the same order. The host batches ResizeObserver entries.
export function anchoredTop(previous,next,top,height) {
  const first=previous.window(top,height,0)
  if (!first.rows.length) return 0
  const start=next.position(first.offset)
  const anchor=next.window(start,1,0)
  if (anchor.rows[0]?.id!==first.rows[0].id) throw RangeError('Row order changed')
  const available=next.total-anchor.after-start
  const within=Math.max(0,Math.min(top-first.before,available-1))
  return Math.max(0,Math.min(next.total-height,start+within))
}
