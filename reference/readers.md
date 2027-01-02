# Display adapters and replay

Markflow · npm 0.2.0 · source 0.3.0 · TypeScript and runnable examples · [Reference](index.md)

**Requires 0.2.0.** Start in the [standalone app](preview.md#standalone-example-with-pinned-versions). The optional `@markflowjs/core/adapters` entry imports no SDK or renderer. Install the readers below to run all fixtures. In production load just the relevant package on the server or via a host-controlled dynamic import. No provider, key, fetch or tool execution is required.

## Install readers

**readers.sh**

~~~~sh
npm install --save-exact ai@7.1.20 @json-render/core@0.24.0 @a2ui/web_core@0.19.1 @openuidev/lang-core@1.4.2 @ag-ui/core@1.0.9
~~~~

Treat decoded events as untrusted. Bound transport bytes and event rate before parsing. Assign each connection its own adapter, capture its identity in the host and discard old connections. Store validated display snapshots, never streams, callbacks or credentials. These narrow projections are not general protocol clients.

## AI SDK 7.1.20

Run `node resume.mjs`. readUIMessageStream resumes from its previous message. assistantParts replaces a cumulative prefix rather than appending history. Even with the final snapshot delivered twice, expect four parts in order: Gate, tool ID, source ID and bold B4 Markdown. No tool payload or source URL crosses into the view.

**resume.mjs**

~~~~js
import { readUIMessageStream } from 'ai'
import { assistantParts } from '@markflowjs/core/adapters'

const reply = assistantParts({messageId:'reply',generation:1})
let seq = 0
async function read(chunks, message) {
  const stream = new ReadableStream({
    start(c) {
      for (const part of chunks) c.enqueue(part)
      c.close()
    }
  })
  for await (const next of readUIMessageStream({message,stream,terminateOnError:true})) {
    message = next
    reply.update(1,++seq,next)
  }
  return message
}
const start = {type:'start',messageId:'reply'}
const line = (id,delta) => [
  {type:'text-start',id},{type:'text-delta',id,delta},{type:'text-end',id}
]
const checkpoint = await read([start,...line('a','Gate'),
  {type:'tool-input-available',toolCallId:'call',toolName:'lookup',input:{}},
  {type:'tool-output-available',toolCallId:'call',output:'untrusted'},
  {type:'source-url',sourceId:'schedule',url:'https://example.org/'}])
const final = await read([start,...line('b','**B4**'),{type:'finish'}],checkpoint)
reply.update(1,++seq,final)
reply.close()
export const message = reply.read()
console.log(JSON.stringify(message.parts))
~~~~

Use positive increasing host sequence numbers and the captured generation. The same ID must retain the existing text prefix. Corrections need a new generation. Limits are 256 input parts, 262144 UTF-16 text units and 128 ASCII ID characters. Unknown parts are omitted. Close on finish or abort. Transport checkpoints and deduplication of raw deltas belong to the host. See the [published text starter](sdk.md).

## Replay without actions

Save **restore.mjs** next to resume.mjs. Run `node restore.mjs`. Expect the same parts followed by four true values. Only resolve IDs in host-authorized maps for this message and generation. In a real app persist the validated snapshot once and import only ArchivedMessage on replay. Importing the fixture here creates the synthetic message for this test.

**restore.mjs**

~~~~js
import { message } from './resume.mjs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { snapshotMessage, ArchivedMessage } from '@markflowjs/react/message'

const channels = { messageId:'reply', generation:1,
  sources:new Map([['schedule',{title:'Flight schedule'}]]),
  tools:new Map([['call',{name:'Lookup',state:'complete',summary:'Boarding'}]])
}
const saved = JSON.stringify(snapshotMessage(message,channels))
const html = renderToStaticMarkup(createElement(ArchivedMessage,{snapshot:JSON.parse(saved)}))
console.log(html.includes('Boarding'), html.includes('Flight schedule'),
  html.split('<strong>B4</strong>').length === 2, !saved.includes('untrusted'))
~~~~

## Cards and surfaces

Run `node surfaces.mjs`. Expect B4, Waiting, A1 B4, null, B4 and Unsupported on successive lines. Insert results with textContent or a trusted text binding.

**surfaces.mjs**

~~~~js
import { createSpecStreamCompiler } from '@json-render/core'
import { A2uiMessageSchema } from '@a2ui/web_core/v0_9'
import { createStreamingParser } from '@openuidev/lang-core'
import { textCard, textSurface, openText } from '@markflowjs/core/adapters'

const card = textCard(createSpecStreamCompiler)
const send = (op,path,value) => card.push(JSON.stringify({op,path,value})+'\n')
send('add','/root','card')
send('add','/elements/card',{type:'Text',props:{text:'A1'},children:[]})
send('replace','/elements/card/props/text','B4')
send('replace','/unknown','ignored')
console.log(card.push('{"op":"replace"'))
card.close()

const surfaceId = 'gate'
const catalogId = 'https://a2ui.org/specification/v0_9/basic_catalog.json'
const panel = textSurface(surfaceId,catalogId)
function update(kind, fields) {
  return panel.update(A2uiMessageSchema.parse({
    version:'v0.9.1',[kind]:{surfaceId,...fields}
  }))
}
update('createSurface',{catalogId})
console.log(update('updateComponents',{components:[{id:'root',component:'Text',text:'Waiting'}]}))
update('updateComponents',{components:[{id:'root',component:'Text',text:{path:'/label'}}]})
const change = value => update('updateDataModel',{path:'/label',value})
console.log(change('A1'), change('B4'))
update('deleteSurface',{})
console.log(change('C7'))

for (const statement of ['root = Text("B4")\n','root = Buy("B4")\n']) {
  console.log(openText(statement,createStreamingParser) ?? 'Unsupported')
}
~~~~

- **json-render 0.24.0** uses createSpecStreamCompiler on reconstructed operations. One Text card supports add and a literal text replacement only. Unknown paths and unfinished lines keep the last display. Close discards the tail. Buffer plus incoming chunk over 16384 characters closes the adapter.
- **A2UI v0.9.1** uses A2uiMessageSchema from @a2ui/web_core 0.19.1. One host-selected surface accepts one root Text component, a literal or /label binding and string updates. Delete is terminal. The catalog ID is compared locally. There is no remote catalog loading. Handle schema exceptions before updating.
- **OpenUI lang-core 1.4.2** accepts one complete newline-terminated root Text literal. The parser must agree with the literal. Unknown, incomplete or dynamic input returns null. No expressions run. Labels and statements are bounded to 2048 UTF-16 units.

## AG-UI 1.0

Run `node run.mjs` with @ag-ui/core 1.0.9. Expect Gate lookup finished true. Bind the origin to the actual connection, never infer it from text events. The EventSchema fixture covers one run, one assistant text message up to 262144 UTF-16 units and one optional tool ID. Repeated finish and older connection events leave the view unchanged. Stop on gaps or errors in the host, call close and restart with a fresh run. No tool arguments or state patches are applied.

**run.mjs**

~~~~js
import { EventSchema } from '@ag-ui/core/schemas'
import { runView } from '@markflowjs/core/adapters'
const run = runView('flight','reply')
const connection = {runId:'flight',threadId:'thread'}
let seq = 0
const receive = (event,origin='flight') => run.update(origin,++seq,EventSchema.parse(event))
receive({type:'RUN_STARTED',...connection})
receive({type:'TEXT_MESSAGE_START',messageId:'reply',role:'assistant'})
receive({type:'TEXT_MESSAGE_CONTENT',messageId:'reply',delta:'late'},'previous')
receive({type:'TEXT_MESSAGE_CONTENT',messageId:'reply',delta:'Gate'})
receive({type:'TEXT_MESSAGE_END',messageId:'reply'})
receive({type:'TOOL_CALL_START',toolCallId:'lookup',toolCallName:'gate',parentMessageId:'reply'})
receive({type:'TOOL_CALL_END',toolCallId:'lookup'})
const finish = {type:'RUN_FINISHED',...connection}
const result = receive(finish)
console.log(result.markdown,result.callId,result.phase,receive(finish) === result)
~~~~

## Instructions for a model

Give the model only the approved subset. For the [gate add-on](extensions.md#local-add-on), a suitable instruction is “Respond in Markdown. Use a component fence only for airport.gate version 1 with one gate string such as B4. If uncertain, return plain text. Never provide executable code as UI, tool results or permissions.” Validate every response in the host. A prompt does not grant access.

## Types

**@markflowjs/core/adapters · TypeScript**

~~~~ts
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
~~~~
