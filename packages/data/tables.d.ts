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

export function measureRows<T extends Row>(rows:readonly T[], measure:(row:T)=>number): {
  total:number
  position(index:number):number
  move(index:number,key:string,height:number):number|null
  window(top:number,height:number,overscan?:number):{offset:number; before:number; after:number; rows:T[]}
}
export function filterRows(dataset:Dataset,rules:readonly {
  field:string; op:'eq'|'contains'|'gte'|'lte'; value:Row[string]
}[],match?:'all'|'any'):Row[]
export function pivot(rows:readonly Row[], rowKey:string,columnKey:string,measure:string):
  Map<Row[string],Map<Row[string],{sum:bigint;count:number}>>
export function selectRows(previous:readonly string[],page:readonly Row[],checked:boolean):string[]
export function importRows(schema:Omit<Dataset,'rows'>,text:string):Dataset
export function pageSource(schema:Omit<Dataset,'rows'>,load:(request:{
  offset:number;limit:number;signal:AbortSignal
})=>Promise<{total:number;rows:readonly Row[]}>):{
  read(offset:number,limit:number):Promise<{offset:number;total:number;rows:readonly Row[]}|null>
  cancel():void
}
export function anchoredTop(previous:ReturnType<typeof measureRows>,next:ReturnType<typeof measureRows>,
  top:number,height:number):number
