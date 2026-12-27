import React from 'react'
import { Markflow } from '@markflowjs/react'
import { createHighlight } from '@markflowjs/react/highlight'
import '@markflowjs/react/theme.css'

const highlight = createHighlight({ theme: 'light' })

export function Colors({ document }) {
  return <Markflow codeHeader document={document} renderBlock={highlight} copy />
}
