import React from 'react'
import { createRoot } from 'react-dom/client'
import { parseDocument } from '@markflow/core'
import { Markflow } from '@markflow/react'
import '@markflow/react/theme.css'

const doc = parseDocument('## Hello Markflow\n\nمرحبًا **بالعالم**')
createRoot(document.getElementById('root')).render(
  <Markflow document={doc} />
)
