export function polynomial(coefficients: readonly number[], min: number, max: number, steps?: number): {
  derivative: number[]
  points: [number,number][]
}
