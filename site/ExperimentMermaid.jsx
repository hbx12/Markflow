import { useEffect, useState } from 'react'
import mermaid from '@mermaid-js/mermaid-base'
import { flowchart } from '@mermaid-js/diagram-flowchart'

mermaid.initialize({ startOnLoad: false, securityLevel: 'stricter', htmlLabels: false })
const ready = mermaid.registerPlugins([flowchart])

import React from 'react'
import { MermaidView } from '@markflowjs/react/mermaid'

async function render(source) {
  await ready
  return (await mermaid.render('markflow', source)).svg
}
export default function Flow(props) {
  return <MermaidView {...props} render={render} className="xp-zoom"/>
}
