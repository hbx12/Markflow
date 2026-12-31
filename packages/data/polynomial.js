// Ascending powers. No expression evaluation or dynamic imports.
export function polynomial(coefficients, min, max, steps = 100) {
  if (!Array.isArray(coefficients) || !coefficients.length || coefficients.length > 33 ||
      ![...coefficients,min,max].every(Number.isFinite) || min >= max ||
      !Number.isInteger(steps) || steps < 1 || steps > 2048) throw RangeError('Invalid polynomial or domain')
  const derivative = coefficients.slice(1).map((a,i)=>a*(i+1))
  if (!derivative.every(Number.isFinite)) throw RangeError('Derivative overflow')
  const points = Array.from({length:steps+1}, (_,i)=>{
    const x = i === steps ? max : min+(max-min)*(i/steps)
    const y = coefficients.reduceRight((sum,a)=>sum*x+a,0)
    if (!Number.isFinite(y)) throw RangeError('Sample overflow')
    return [x,y]
  })
  return { derivative:derivative.length ? derivative : [0], points }
}
