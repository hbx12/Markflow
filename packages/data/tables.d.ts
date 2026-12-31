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
