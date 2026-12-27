import React from 'react'
import { Markflow } from '@markflow/react'
import { createHighlight } from '@markflow/react/highlight'
import '@markflow/react/theme.css'

const highlight = createHighlight({ theme: 'light' })

export function Colors({ document }) {
  return <Markflow codeHeader document={document} renderBlock={highlight} copy />
}
