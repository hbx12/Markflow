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

// Explicit real-domain families. Keep excluded points even after cancellation of a factor.
export function sampleReal(model,min,max,steps=100) {
  const bounded=x=>Number.isFinite(x)&&Math.abs(x)<=1e6
  if (!bounded(min)||!bounded(max)||min>=max||!Number.isInteger(steps)||steps<2||steps>2048)
    throw RangeError('Invalid sample range')
  let evaluate,excluded,hole,formula
  if (model.kind==='difference' || model.kind==='reciprocal') {
    const a=model.a
    if (!bounded(a)) throw RangeError('Invalid parameter')
    excluded=a
    if (model.kind==='difference') {
      // (x²-a²)/(x-a), x != a
      evaluate=x=>x+a
      formula='x '+(a<0?'− ':'+ ')+Math.abs(a)
      hole=[a,2*a]
    } else {
      evaluate=x=>1/(x-a)
      formula='1/(x − ('+a+'))'
    }
  } else if (model.kind==='rootSquare') {
    evaluate=Math.abs
    formula='|x|'
  } else if (model.kind==='sine' && ['deg','rad'].includes(model.unit)) {
    const factor=model.unit==='deg'?Math.PI/180:1
    evaluate=x=>Math.sin(x*factor)
    formula='sin(x) · '+model.unit
  } else throw TypeError('Unknown model or angle unit')
  const xs=new Set(Array.from({length:steps+1},(_,i)=>i===steps?max:min+(max-min)*(i/steps)))
  if (excluded>=min && excluded<=max) xs.add(excluded)
  const segments=[],points=[]
  let segment
  for (const x of [...xs].sort((a,b)=>a-b)) {
    if (x===excluded) {
      points.push([x,null])
      segment=undefined
      continue
    }
    const y=evaluate(x)
    if (!Number.isFinite(y)) throw RangeError('Sample overflow')
    points.push([x,y])
    if (!segment) segments.push(segment=[])
    segment.push([x,y])
  }
  return {formula,excluded,hole,segments,points}
}
