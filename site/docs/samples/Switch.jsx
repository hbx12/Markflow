import React from 'react'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import '@markflowjs/react/theme.css'

export function Switch({ markdown, enabled, Original }) {
  if (!enabled) return <Original>{markdown}</Original>
  return <Markflow document={parseDocument(markdown)} />
}
