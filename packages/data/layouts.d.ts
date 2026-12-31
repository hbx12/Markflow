export type Mark = {path:string, tone:number, filled:boolean, label:string}
export function layoutRegistry(): {kind:string,fields:string[]}[]
export function layoutMarks(d3:object, rows:readonly (readonly number[])[], kind:string): Mark[] | null
