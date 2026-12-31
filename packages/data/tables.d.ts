import type { Dataset, Row } from './index.js'
export function tablePage(dataset: Dataset, options?: {
  search?: string
  filter?: { field:string, value:Row[string] }
  group?: string
  sort?: string
  descending?: boolean
  selected?: readonly string[]
  offset?: number
  limit?: number
}): { total:number, groups:Map<Row[string],number>, rows:Row[], json:()=>string }
export function editCell(dataset: Dataset, change: {
  revision:number, id:string, field:string, value:Row[string]
}, approve: (original:Dataset, candidate:Dataset) => boolean): Dataset
export function rowWindow<T extends Row>(rows: readonly T[], options: {
  top:number; height:number; rowHeight:number; overscan?:number
}): {offset:number; before:number; after:number; rows:T[]}
export function exportCSV(rows:readonly Row[], fields:readonly string[]): string
