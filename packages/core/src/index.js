import { runtime } from './runtime.js'
import { joinProtocols } from './protocols.js'
import { gfmFromMarkdown } from 'mdast-util-gfm'
import { gfm } from 'micromark-extension-gfm'

const gfmOptions = { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] }

export const { createDocument, applyInput, parseDocument } = runtime({ options: gfmOptions, joinProtocols })
