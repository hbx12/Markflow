// Construct fresh options, never merge arbitrary properties from the model.
export function chartOptions(rows, field, kind) {
  if (!Array.isArray(rows) || !rows.length || rows.length > 500 ||
      !['column','bar','line','step','area','scatter','pie','donut','funnel','radial','treemap'].includes(kind))
    return null
  const labels = [], values = []
  for (const row of rows) {
    if (!row || typeof row.id !== 'string' || !row.id || row.id.length > 80 ||
        /[<>{}\x00-\x1f]/.test(row.id) || !Object.hasOwn(row,field) ||
        !Number.isSafeInteger(row[field])) return null
    labels.push(row.id)
    values.push(row[field])
  }
  if (new Set(labels).size !== labels.length) return null
  const base = { animation:false, tooltip:{show:false}, aria:{enabled:true} }
  if (['pie','donut','funnel','treemap'].includes(kind)) {
    if (values.some(n=>n<0) || !values.some(n=>n>0)) return null
    const type = kind === 'donut' ? 'pie' : kind
    return { ...base, series:[{ type, ...(kind==='donut'?{radius:['40%','70%']}:{}),
      data:values.map((value,i)=>({name:labels[i],value})) }] }
  }
  const category = { type:'category', data:labels }
  const value = { type:'value' }
  if (kind==='radial') return { ...base, polar:{}, radiusAxis:category, angleAxis:value,
    series:[{type:'bar',coordinateSystem:'polar',data:values}] }
  const type = ['area','step'].includes(kind) ? 'line' : kind==='column' ? 'bar' : kind
  return { ...base, xAxis:kind==='bar'?value:category, yAxis:kind==='bar'?category:value,
    series:[{ type, data:values, ...(kind==='area'?{areaStyle:{}}:{}),
      ...(kind==='step'?{step:'end'}:{}) }] }
}
