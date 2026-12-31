import type { Document } from './index.js'
/** Owns the children of an empty HTML container. Feed ordered Core snapshots. */
export function mountMarkdown(root: HTMLElement): (document: Document) => void
