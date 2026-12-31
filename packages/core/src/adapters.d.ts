import type { Revision } from './index.js'
export type DisplayPart = Readonly<{id:string} & (
  {kind:'text';markdown:string} | {kind:'source';sourceId:string} | {kind:'tool';callId:string}
)>
export type DisplayMessage = Revision & {readonly parts: readonly DisplayPart[]}
export function assistantParts(revision:Revision): {
  read(): DisplayMessage
  update(generation:number,seq:number,message:unknown):DisplayMessage
  close():void
}
export function textCard(createCompiler:()=>{push(line:string):unknown;getResult():unknown}):{
  read():string|null
  push(chunk:string):string|null
  close():void
}
export function textSurface(surfaceId:string,catalogId:string):{
  read():string|null
  update(frame:unknown):string|null
}
export function openText(statement:string,createParser:(schema:object,root:string)=>{push(line:string):unknown}):string|null
export type RunView = Readonly<{phase:'idle'|'running'|'text'|'tool'|'finished'|'cancelled';markdown:string;callId:string|null}>
export function runView(runId:string,messageId:string):{
  read():RunView
  update(origin:string,seq:number,event:unknown):RunView
  close():void
}
