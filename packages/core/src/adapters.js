// Display-only projections. Feed decoded JSON from a trusted transport.
// Capture generation/sequence outside the payload. Never forward tool inputs.
const id = s => typeof s === 'string' && /^[A-Za-z0-9_.:-]{1,128}$/.test(s)
const label = s => typeof s === 'string' && s.length <= 2048 && !!s.trim()
const only = (obj, keys) => obj && typeof obj === 'object' && !Array.isArray(obj) &&
  Object.keys(obj).length === keys.length && keys.every(k=>Object.hasOwn(obj,k))
const text = (markdown,i) => ({id:'text-'+i,kind:'text',markdown})
const tool = callId => ({id:'tool-'+callId,kind:'tool',callId})

// Cumulative UI messages replace the view. Only opaque channel IDs cross the
// boundary. A missing prefix or an earlier transport cursor cannot rewind it.
export function assistantParts(revision) {
  const {messageId,generation} = revision
  if (!id(messageId) || !Number.isSafeInteger(generation) || generation<0) throw TypeError('Invalid revision')
  let last = 0, closed = false
  let view = Object.freeze({messageId,generation,parts:Object.freeze([])})
  return {
    read:()=>view,
    close:()=>{closed=true},
    update(gen,seq,message) {
      if (closed || gen!==generation || !Number.isSafeInteger(seq) || seq<=last ||
          message?.role!=='assistant' || message.id!==messageId ||
          !Array.isArray(message.parts) || message.parts.length>256) return view
      const parts = [], seen = new Set()
      let size = 0
      for (const item of message.parts) {
        const type = item?.type
        let part
        if (type==='text') {
          if (typeof item.text!=='string' || (size+=item.text.length)>262144) return view
          part = text(item.text,parts.length)
        } else if (type==='source-url' || type==='source-document') {
          if (!id(item.sourceId)) return view
          part = {id:'source-'+item.sourceId,kind:'source',sourceId:item.sourceId}
        } else if (type==='dynamic-tool' || (typeof type==='string' && type.startsWith('tool-'))) {
          if (!id(item.toolCallId)) return view
          part = tool(item.toolCallId)
        } else continue
        if (seen.has(part.id)) continue
        const prior = view.parts[parts.length]
        if (prior && (prior.id!==part.id || (part.kind==='text' &&
            !part.markdown.startsWith(prior.markdown)))) return view
        seen.add(part.id)
        parts.push(Object.freeze(part))
      }
      if (parts.length<view.parts.length) return view
      last=seq
      view=Object.freeze({messageId,generation,parts:Object.freeze(parts)})
      return view
    }
  }
}

// Newline-delimited SpecStream. Reconstruct a fresh spec from
// allowlisted data. Unknown paths and truncated rows never enter the compiler.
export function textCard(createCompiler) {
  let buffer='', rooted=false, closed=false, current=null
  function accept(line) {
    try {
      const patch=JSON.parse(line)
      if (!only(patch,['op','path','value'])) return
      const {op,path,value}=patch
      if (!rooted) {
        rooted=op==='add' && path==='/root' && value==='card'
        return
      }
      let next
      if (current===null && op==='add' && path==='/elements/card' &&
          only(value,['type','props','children']) && value.type==='Text' &&
          only(value.props,['text']) && Array.isArray(value.children) && !value.children.length) {
        next=value.props.text
      } else if (current!==null && op==='replace' && path==='/elements/card/props/text') next=value
      if (!label(next)) return
      const compiler=createCompiler()
      const frames=[
        {op:'add',path:'/root',value:'card'},
        {op:'add',path:'/elements/card',value:{type:'Text',props:{text:current ?? next},children:[]}}
      ]
      if (current!==null) frames.push({op:'replace',path:'/elements/card/props/text',value:next})
      for (const frame of frames) compiler.push(JSON.stringify(frame)+'\n')
      if (compiler.getResult()?.elements?.card?.props?.text===next) current=next
    } catch { /* Keep the last verified card. */ }
  }
  return {
    read:()=>current,
    close(){ closed=true; buffer='' },
    push(chunk) {
      if (closed) return current
      if (typeof chunk!=='string'||buffer.length+chunk.length>16384) { closed=true; return current }
      const lines=(buffer+chunk).split('\n')
      buffer=lines.pop()
      for (const line of lines) accept(line)
      return current
    }
  }
}

export function textSurface(surfaceId,catalogId) {
  if (!id(surfaceId)||!label(catalogId)) throw TypeError('Invalid surface')
  let phase='empty', current=null
  return {
    read:()=>current,
    update(frame) {
      if (phase==='deleted' || frame?.version!=='v0.9.1') return current
      const event=Object.keys(frame).filter(key=>key!=='version')
      if (event.length!==1) return current
      const kind=event[0], body=frame[kind]
      if (body?.surfaceId!==surfaceId) return current
      if (kind==='deleteSurface' && only(body,['surfaceId'])) {
        phase='deleted'
        current=null
      } else if (kind==='createSurface' && phase==='empty' &&
          only(body,['surfaceId','catalogId']) && body.catalogId===catalogId) phase='created'
      else if (kind==='updateComponents' && (phase==='created' || phase==='bound') && only(body,['surfaceId','components']) &&
          Array.isArray(body.components) && body.components.length===1) {
        const row=body.components[0]
        if (only(row,['id','component','text']) && row.id==='root' && row.component==='Text') {
          if (label(row.text)) {
            current=row.text
            phase='created'
          } else if (only(row.text,['path']) && row.text.path==='/label') phase='bound'
        }
      } else if (kind==='updateDataModel' && phase==='bound' && only(body,['surfaceId','path','value']) &&
          body.path==='/label' && label(body.value)) current=body.value
      return current
    }
  }
}

// Literal-only OpenUI subset. Never evaluate expressions or choose a renderer by name.
export function openText(statement,createParser) {
  if (!label(statement)) return null
  const match=/^root = Text\(("(?:[^"\\\r\n]|\\.)*")\)\n$/.exec(statement)
  if (!match) return null
  try {
    const literal=JSON.parse(match[1])
    const schema={type:'object',$defs:{Text:{type:'object',properties:{text:{type:'string'}},required:['text']}}}
    const {root,meta}=createParser(schema,'Text').push(statement)
    return !meta.errors.length && !meta.incomplete && root?.typeName==='Text' && !root.hasDynamicProps &&
      label(literal) && root.props.text===literal ? literal : null
  } catch { return null }
}

// AG-UI content frames lack a run ID. Require one from the captured connection.
export function runView(runId,messageId) {
  if (!id(runId)||!id(messageId)) throw TypeError('Invalid run')
  let view=Object.freeze({phase:'idle',markdown:'',callId:null})
  let thread, last=0
  return {
    read:()=>view,
    close(){ if (view.phase!=='finished') view=Object.freeze({...view,phase:'cancelled'}) },
    update(origin,seq,event) {
      if (origin!==runId || !Number.isSafeInteger(seq) || seq<=last || !event ||
          (event.runId!==undefined && event.runId!==runId)) return view
      const {type}=event
      let {phase,markdown,callId}=view
      if (phase==='idle' && type==='RUN_STARTED' && event.runId===runId && id(event.threadId)) {
        thread=event.threadId
        phase='running'
      } else if (phase==='running' && type==='TEXT_MESSAGE_START' &&
          event.role==='assistant' && event.messageId===messageId && !markdown && !callId) phase='text'
      else if (phase==='text' && event.messageId===messageId && type==='TEXT_MESSAGE_CONTENT' &&
          typeof event.delta==='string' && markdown.length+event.delta.length<=262144) markdown+=event.delta
      else if (phase==='text' && event.messageId===messageId && type==='TEXT_MESSAGE_END') phase='running'
      else if (phase==='running' && type==='TOOL_CALL_START' && !callId &&
          event.parentMessageId===messageId && id(event.toolCallId)) {
        phase='tool'
        callId=event.toolCallId
      } else if (phase==='tool' && type==='TOOL_CALL_END' && event.toolCallId===callId) phase='running'
      else if (phase==='running' && type==='RUN_FINISHED' && event.threadId===thread && event.runId===runId) phase='finished'
      else return view
      last=seq
      view=Object.freeze({phase,markdown,callId})
      return view
    }
  }
}
