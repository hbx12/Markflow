export function plotRegistry(): {kind:string, fields:string[]}[]
export function plotSpec(rows: readonly (readonly number[])[], kind:string): {
  data:Record<string,unknown>[]
  layout:Record<string,unknown>
} | null
