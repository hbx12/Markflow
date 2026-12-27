export type Column = Readonly<{ type: 'integer' | 'string'; unit?: string }>
export type Row = Readonly<{ id: string } & Record<string, string | number | null>>
export type Dataset = Readonly<{
  id: string
  revision: number
  columns: Readonly<Record<string, Column>>
  rows: readonly Row[]
}>
export type Ratio =
  | { status: 'missing' | 'partial'; missing: string[] }
  | { status: 'zero-denominator'; total: bigint; count: bigint }
  | { status: 'ready'; total: bigint; count: bigint; decimal: string }
export function createDataset(input: Dataset): Dataset
export function sortRows<T extends Row>(rows: readonly T[], field: string, descending?: boolean): T[]
export function ratioOfSums(rows: readonly Row[], numerator: string, denominator: string): Ratio
export function projectRows<K extends string>(dataset: Dataset, options: {
  fields: readonly K[]
  rowIds: readonly string[]
}): Array<Pick<Row, K>>
