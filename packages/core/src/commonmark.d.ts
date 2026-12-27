import type { Document, Revision, Input } from './index.js'

type Options = { dialect?: 'commonmark' }
type CommonDocument = Document & { readonly dialect: 'commonmark' }
export function createDocument(revision: Revision & Options): CommonDocument
export function applyInput(document: CommonDocument, input: Input): CommonDocument
export function parseDocument(source: string, options?: Partial<Revision> & Options): CommonDocument
