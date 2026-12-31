export type Calculation =
  | {op:'convert', value:number, from:string, to:string}
  | {op:'inverse'|'determinant', matrix:number[][]}
  | {op:'differentiate', expression:string}
export interface MathEngine {
  unit(value:number, from:string): { toNumber(to:string):number }
  det(matrix:number[][]): unknown
  inv(matrix:number[][]): unknown
  derivative(expression:string, variable:string): { toString():string }
}
export function calculate(engine:MathEngine, request:Calculation): string | number | number[][] | null
