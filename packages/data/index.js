// Only declared scalar fields enter the shared model. IDs stay strings.
export function createDataset({ id, revision, columns, rows }) {
  if (typeof id !== 'string' || !id || !Number.isSafeInteger(revision) || revision < 0) {
    throw new TypeError('Expected a dataset ID and a non-negative revision')
  }
  const fields = Object.entries(columns).map(([name, { type, unit }]) => {
    if (name === 'id' || !['string', 'integer'].includes(type)) {
      throw new TypeError(`Invalid column: ${name}`)
    }
    return [name, Object.freeze({ type, unit })]
  })
  const seen = new Set()
  const records = rows.map(row => {
    if (typeof row.id !== 'string' || !row.id || seen.has(row.id)) {
      throw new TypeError('Expected a unique string row ID')
    }
    seen.add(row.id)
    const values = fields.map(([key, { type }]) => {
      const value = row[key]
      const valid = type === 'integer' ? Number.isSafeInteger(value) : typeof value === 'string'
      if (value !== null && !valid) throw new TypeError(`Invalid value for ${key}`)
      return [key, value]
    })
    return Object.freeze({ id: row.id, ...Object.fromEntries(values) })
  })
  return Object.freeze({
    id, revision, columns: Object.freeze(Object.fromEntries(fields)), rows: Object.freeze(records),
  })
}

export function sortRows(rows, field, descending = false) {
  return [...rows].sort((a, b) => {
    const x = a[field]
    const y = b[field]
    if (x === y) return 0
    if (x === null || y === null) return x === null ? 1 : -1
    return (x < y ? -1 : 1) * (descending ? -1 : 1)
  })
}

// Keep the exact fraction. Round only once, to hundredths, for display.
export function ratioOfSums(rows, numerator, denominator) {
  let total = 0n
  let count = 0n
  const missing = []
  for (const row of rows) {
    const x = row[numerator]
    const y = row[denominator]
    if (x === null || y === null) {
      missing.push(row.id)
      continue
    }
    if (!Number.isSafeInteger(x) || !Number.isSafeInteger(y) || x < 0 || y < 0) {
      throw new TypeError('Ratio inputs must be non-negative safe integers or null')
    }
    total += BigInt(x)
    count += BigInt(y)
  }
  if (!rows.length || missing.length === rows.length) return { status: 'missing', missing }
  if (missing.length) return { status: 'partial', missing }
  if (!count) return { status: 'zero-denominator', total, count }
  const cents = (total * 100n + count / 2n) / count
  const decimal = `${cents / 100n}.${String(cents % 100n).padStart(2, '0')}`
  return { status: 'ready', total, count, decimal }
}

// The host supplies an explicit allowlist. Even the row ID must be requested.
// Reject stale selections instead of quietly widening the export scope.
export function projectRows(dataset, { fields, rowIds }) {
  if (!Array.isArray(fields) || !fields.length || new Set(fields).size !== fields.length) {
    throw new TypeError('Expected a non-empty list of unique export fields')
  }
  for (const field of fields) {
    if (typeof field !== 'string' || (field !== 'id' && !Object.hasOwn(dataset.columns, field))) {
      throw new TypeError('Undeclared export field')
    }
  }
  if (!Array.isArray(rowIds) || new Set(rowIds).size !== rowIds.length) {
    throw new TypeError('Expected unique export row IDs')
  }
  const byId = new Map(dataset.rows.map(row => [row.id, row]))
  return rowIds.map(id => {
    const row = byId.get(id)
    if (!row) throw new RangeError('Unknown export row ID')
    return Object.fromEntries(fields.map(field => [field, row[field]]))
  })
}
