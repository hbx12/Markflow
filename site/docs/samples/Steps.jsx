import React from 'react'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import '@markflowjs/react/theme.css'

const graph = {
  version: 'D2', title: 'مسار الطلب', direction: 'horizontal',
  nodes: [{ id: 'a', label: 'Browser' }, { id: 'b', label: 'Server' }],
  edges: [{ from: 'a', to: 'b' }],
  steps: [
    { id: 'send', focus: ['a'], text: 'أرسل الطلب' },
    { id: 'read', focus: ['b'], text: 'اقرأ الرد' }
  ]
}
const doc = parseDocument('~~~diagram\n' + JSON.stringify(graph) + '\n~~~')
const options = {
  locale: 'ar',
  labels: { next: 'تقدم', restart: 'من البداية' },
  progress: (current, total) => current + ' / ' + total,
  renderIcon: key => key === 'next' ? '←' : undefined
}
export function Steps() {
  return <section dir="rtl" lang="ar">
    <Markflow document={doc} steps={options} />
  </section>
}
