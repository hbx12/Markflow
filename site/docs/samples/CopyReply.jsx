import React from 'react'
import { Markflow } from '@markflow/react'
import '@markflow/react/theme.css'

export function CopyReply({ document }) {
  return <Markflow document={document} copy={{
    locale: 'ar',
    labels: { code: 'نسخ المثال' },
    code: true,
    table: true
  }} />
}
