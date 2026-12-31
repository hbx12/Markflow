// Only a trusted host supplies the numeric backend. Requests never select a method.
const units = new Set(['mm','cm','m','km','g','kg','ms','s','min','h','K','degC','degF'])
const scalar = x=>Number.isFinite(x) && Math.abs(x)<=1e9
const term = /^(?:sin\(x\)|cos\(x\)|exp\(x\)|(?:\d{1,5}\*)?x(?:\^(?:[1-9]|1[0-2]))?|\d{1,5})$/
const square = a=>Array.isArray(a) && a.length>0 && a.length<=8 && [...a].every(row=>
  Array.isArray(row) && row.length===a.length && [...row].every(scalar))

export function calculate(engine, request) {
  try {
    if (request.op==='convert') {
      const {value,from,to} = request
      if (!scalar(value) || !units.has(from) || !units.has(to)) return null
      const input = engine.unit(value,from)
      if (['K','degC','degF'].includes(from) && input.toNumber('K')<0) return null
      const result = input.toNumber(to)
      return Number.isFinite(result) ? result : null
    }
    if (request.op==='differentiate') {
      const {expression} = request
      if (typeof expression!=='string' || expression.length>128) return null
      const terms = expression.split('+').map(s=>s.trim())
      if (terms.length>8 || !terms.every(s=>term.test(s))) return null
      return engine.derivative(terms.join(' + '),'x').toString()
    }
    const {matrix,op} = request
    if (!square(matrix)) return null
    const a = matrix.map(row=>[...row])
    const det = engine.det(a)
    if (!Number.isFinite(det)) return null
    if (op==='determinant') return det
    if (op!=='inverse' || det===0) return null
    const inverse = engine.inv(a)
    if (!square(inverse)) return null
    // Reject inaccurate numeric inverses, even for nonzero floating point determinants.
    for (let i=0;i<a.length;i++) for (let j=0;j<a.length;j++) {
      const entry = a[i].reduce((sum,x,k)=>sum+x*inverse[k][j],0)
      if (Math.abs(entry-Number(i===j))>1e-8) return null
    }
    return inverse
  } catch { return null }
}
