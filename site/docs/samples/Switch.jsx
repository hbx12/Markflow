import React from 'react'
import { parseDocument } from '@markflow/core'
import { Markflow } from '@markflow/react'
import '@markflow/react/theme.css'

export function Switch({ markdown, enabled, Original }) {
  if (!enabled) return <Original>{markdown}</Original>
  return <Markflow document={parseDocument(markdown)} />
}
