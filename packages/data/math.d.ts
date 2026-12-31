export type Calculation =
  | {op:'multiply', matrix:number[][], right:number[][]}
  | {op:'solve', matrix:number[][], rhs:number[]}
  | {op:'integral', coefficients:number[], min:number, max:number}
  | {op:'fraction', numerator:number, denominator:number}
  | {op:'deviation', values:number[], population:boolean}
  | {op:'convert', value:number, from:string, to:string}
  | {op:'inverse'|'determinant', matrix:number[][]}
  | {op:'differentiate', expression:string}
export interface MathEngine {
  multiply?(a:number[][],b:number[][]):unknown
  lusolve?(a:number[][],b:number[]):unknown
  fraction?(a:number,b:number):{toFraction():string}
  std?(values:number[],normalization:'uncorrected'|'unbiased'):unknown
  unit(value:number, from:string): { toNumber(to:string):number }
  det(matrix:number[][]): unknown
  inv(matrix:number[][]): unknown
  derivative(expression:string, variable:string): { toString():string }
}
export function calculate(engine:MathEngine, request:Calculation): string | number | number[][] | null
