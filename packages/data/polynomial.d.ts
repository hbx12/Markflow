export function polynomial(coefficients: readonly number[], min: number, max: number, steps?: number): {
  derivative: number[]
  points: [number,number][]
}
export type RealModel = {kind:'difference'|'reciprocal';a:number} | {kind:'rootSquare'} | {kind:'sine';unit:'deg'|'rad'}
export function sampleReal(model:RealModel,min:number,max:number,steps?:number):{
  formula:string;excluded:number|undefined;hole:[number,number]|undefined
  segments:[number,number][][];points:[number,number|null][]
}
