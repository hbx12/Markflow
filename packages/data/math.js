// Only a trusted host supplies the numeric backend. Requests never select a method.
const units = new Set(['mm','cm','m','km','g','kg','ms','s','min','h','K','degC','degF'])
const scalar = x=>Number.isFinite(x) && Math.abs(x)<=1e9
const term = /^(?:sin\(x\)|cos\(x\)|exp\(x\)|(?:\d{1,5}\*)?x(?:\^(?:[1-9]|1[0-2]))?|\d{1,5})$/
const square = a=>Array.isArray(a) && a.length>0 && a.length<=8 && [...a].every(row=>
  Array.isArray(row) && row.length===a.length && [...row].every(scalar))

export function calculate(engine, request) {
  try {
    if (request.op==='fraction') {
      const {numerator,denominator}=request
      if (![numerator,denominator].every(Number.isSafeInteger)||!denominator) return null
      return engine.fraction(numerator,denominator).toFraction()
    }
    if (request.op==='deviation') {
      const {values,population}=request
      if (!Array.isArray(values)||values.length>4096||values.length<2||![...values].every(scalar)||
          typeof population!=='boolean') return null
      const sd=engine.std(values,population?'uncorrected':'unbiased')
      return Number.isFinite(sd)?sd:null
    }
    if (request.op==='integral') {
      const {coefficients,min,max}=request
      if (!Array.isArray(coefficients)||!coefficients.length||coefficients.length>33||
          ![...coefficients,min,max].every(scalar)) return null
      const area=x=>coefficients.reduceRight((sum,v,i)=>sum*x+v/(i+1),0)*x
      const result=area(max)-area(min)
      return Number.isFinite(result)?result:null
    }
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
    if (op==='multiply') {
      if (!square(request.right)||request.right.length!==a.length) return null
      const product=engine.multiply(a,request.right)
      return square(product)?product:null
    }
    const det = engine.det(a)
    if (!Number.isFinite(det)) return null
    if (op==='determinant') return det
    if (op==='solve' && det!==0) {
      const {rhs}=request
      if (!Array.isArray(rhs)||rhs.length!==a.length||![...rhs].every(scalar)) return null
      const solution=engine.lusolve(a,rhs)
      if (!Array.isArray(solution)||solution.length!==a.length||
          !solution.every(row=>Array.isArray(row)&&row.length===1&&scalar(row[0]))) return null
      return a.every((row,i)=>Math.abs(row.reduce((sum,v,j)=>sum+v*solution[j][0],0)-rhs[i])<=
        1e-8*Math.max(1,Math.abs(rhs[i]))) ? solution : null
    }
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
