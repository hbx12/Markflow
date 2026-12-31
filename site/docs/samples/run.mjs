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
