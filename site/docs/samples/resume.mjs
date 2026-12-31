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
