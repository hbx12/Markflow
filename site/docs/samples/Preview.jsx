import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { technical } from '@markflowjs/react/technical'
import '@markflowjs/react/theme.css'

const doc = parseDocument('> [!TIP]\n> **Gate** B4')
const tex = String.raw`\frac{1}{2}`
const flow = 'flowchart LR\n A[Browser] --> B[Server]'
const palette = { surface:'#ffffff', text:'#14231f', node:'#eef5f1',
  stroke:'#126659', edge:'#126659', arrow:'#126659' }

async function loadMath() {
  const [{ MathView }, { default: engine }] = await Promise.all([
    import('@markflowjs/react/math'), import('katex')
  ])
  return <MathView source={tex} engine={engine}>{tex}</MathView>
}

async function loadFlow() {
  const [{ MermaidView }, { default: engine }, { flowchart }] = await Promise.all([
    import('@markflowjs/react/mermaid'), import('@mermaid-js/mermaid-base'),
    import('@mermaid-js/diagram-flowchart')
  ])
  engine.initialize({ startOnLoad:false, securityLevel:'stricter', htmlLabels:false })
  await engine.registerPlugins([flowchart])
  const render = async source => (await engine.render('example-flow', source)).svg
  return <MermaidView source={flow} render={render} palette={palette} zoomLabel="Zoom">
    <pre>{flow}</pre>
  </MermaidView>
}

function Panel({ label, load, source }) {
  const [view, setView] = useState(null)
  const [status, setStatus] = useState('')
  async function open() {
    setStatus('Loading')
    try {
      setView(await load())
      setStatus('')
    } catch {
      setStatus('Engine unavailable')
    }
  }
  return <section>
    <button disabled={!!view || status === 'Loading'} onClick={open}>{label}</button>
    <span role="status">{status}</span>
    {view ?? <pre>{source}</pre>}
  </section>
}

createRoot(document.getElementById('root')).render(<>
  <Markflow document={doc} renderBlock={technical({ alerts:true })}/>
  <Panel label="Fraction" load={loadMath} source={tex}/>
  <Panel label="Flow" load={loadFlow} source={flow}/>
</>)
