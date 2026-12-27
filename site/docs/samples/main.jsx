import React from 'react'
import { createRoot } from 'react-dom/client'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import '@markflowjs/react/theme.css'

const doc = parseDocument('## Hello Markflow\n\nمرحبًا **بالعالم**')
createRoot(document.getElementById('root')).render(
  <Markflow document={doc} />
)
