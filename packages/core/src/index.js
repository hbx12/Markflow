import { runtime } from './runtime.js'
import { joinProtocols } from './protocols.js'
import { gfmFromMarkdown } from 'mdast-util-gfm'
import { gfm } from 'micromark-extension-gfm'

const gfmOptions = { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] }

export const { createDocument, applyInput, parseDocument } = runtime({ options: gfmOptions, joinProtocols })

// Only project assistant text. A UI message is cumulative, never an append.
export function assistantSnapshot(document, generation, message) {
  if (generation !== document.generation || document.phase !== 'streaming' || message?.id !== document.messageId ||
      message.role !== 'assistant' || !Array.isArray(message.parts)) return document
  const text = []
  for (const part of message.parts) {
    if (part?.type !== 'text') continue
    if (typeof part.text !== 'string') return document
    text.push(part.text)
  }
  return text.length ? applyInput(document, {
    messageId:document.messageId, generation:document.generation,
    seq:document.seq+1, kind:'snapshot', text:text.join('\n\n')
  }) : document
}
