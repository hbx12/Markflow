# Using Markflow 0.2.0

Markflow 0.2.0 · Source · compatibility starters use 0.1.1 · [Reference](index.md)

Until all three 0.2.0 packages are available on npm, use [React 0.1.1](start.md) or [Vanilla](vanilla.md), or try the source archives below. Experiments use the version built into this site.

## Install from npm once all three packages are available

In an existing React app install matching versions together. Verify a single shared Core with npm ls @markflowjs/core.

**Terminal**

~~~~sh
npm install --save-exact @markflowjs/core@0.2.0 @markflowjs/data@0.2.0 @markflowjs/react@0.2.0
~~~~

[Formatted DOM and Web Components](dom.md) · [Display adapters and replay](readers.md) · [Local add-on](extensions.md#local-add-on)

## Install outside the checkout

Use the 0.2.0 checkout of hbx12/Markflow. With Node 24 and npm 11, save this as **preview.sh** outside the repository and run it with sh from the checkout root. It packs the three source directories into a fresh temporary app. Change into the printed directory. Check that npm lists a single shared Core 0.2.0. React and React DOM 18.3.1 also work as a pair for the tested hydration example.

**preview.sh**

~~~~sh
set -eu
app=$(mktemp -d)
npm pack ./packages/core ./packages/data ./packages/react --ignore-scripts --pack-destination "$app"
cd "$app"
pwd
npm init -y
npm install --ignore-scripts ./markflowjs-core-0.2.0.tgz ./markflowjs-data-0.2.0.tgz ./markflowjs-react-0.2.0.tgz react@19.3.1 react-dom@19.3.1
npm ls @markflowjs/core
npm install -D vite@8.4.6
echo '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><div id="root"></div><script type="module" src="./Preview.jsx"></script>' > index.html
~~~~

Keep your production lockfile separate. To roll back, restore the original app code, manifest and lockfile together and run npm ci. Never mix the 0.2.0 renderer with Core 0.1.1.

## Choose a family

- [Text and tabs](https://hbx12.github.io/Markflow/#experiments/markdown) → [technical and academic options](formats.md). Opt into each handler separately.
- [Pause and select](https://hbx12.github.io/Markflow/#experiments/stream) · [Cancel](https://hbx12.github.io/Markflow/#play) → [reading mode](stream.md#keep-reading-after-cancel). Compare the received source with [the same chunks](https://hbx12.github.io/Markflow/#compare). Cancellation does not authorize replay.
- [Custom views](https://hbx12.github.io/Markflow/#experiments/styles) → [tokens](styles.md). [Registry](https://hbx12.github.io/Markflow/#experiments/registry) → [aliases, composition and revocation](extensions.md#session-scope).
- [Steps](https://hbx12.github.io/Markflow/#experiments/diagram) → [built-in controls](diagram.md#step-diagrams). [Code](https://hbx12.github.io/Markflow/#experiments/code) → [optional Shiki](highlight.md).
- [Approvals](https://hbx12.github.io/Markflow/#experiments/action) → [host actions](actions.md). [History](https://hbx12.github.io/Markflow/#experiments/history) → [stored messages](messages.md). [Gaps](https://hbx12.github.io/Markflow/#experiments/inspect) → [inspector](inspector.md). [Untrusted input](https://hbx12.github.io/Markflow/#experiments/safety) → [limits](safety.md).

## Tables and plots

Save **report.mjs** and run `node report.mjs`. Expect 75.00, rows A and B, bars 100 and 200, scatter3d and two disconnected segments. These projections work without a chart engine. [Explore reports](https://hbx12.github.io/Markflow/#experiments/report) or [copy a Markdown table](https://hbx12.github.io/Markflow/#experiments/table).

**report.mjs**

~~~~js
import { createDataset, ratioOfSums } from '@markflowjs/data'
import { filterRows, tablePage, exportCSV } from '@markflowjs/data/tables'
import { chartOptions } from '@markflowjs/data/charts'
import { plotSpec } from '@markflowjs/data/plots'
import { sampleReal } from '@markflowjs/data/polynomial'

const sales = createDataset({ id:'sales', revision:1,
  columns:{ amount:{type:'integer'}, orders:{type:'integer'} },
  rows:[{id:'A',amount:100,orders:1},{id:'B',amount:200,orders:3},{id:'C',amount:50,orders:0}]
})
const rows = filterRows(sales,[{field:'orders',op:'gte',value:1}])
const page = tablePage({...sales, rows},{limit:10})
const ratio = ratioOfSums(rows,'amount','orders')
console.log(ratio.status === 'ready' ? ratio.decimal : ratio.status)
console.log(exportCSV(page.rows,['id','amount']))
const options = chartOptions(rows,'amount','bar')
console.log(options?.series[0].data ?? 'Use table')
const plot = plotSpec([[0,0,0],[1,1,2],[2,3,4]],'line3d')
console.log(plot?.data[0].type ?? 'Use tuples')
console.log(sampleReal({kind:'difference',a:1},-2,2).segments.length)
~~~~

For [structured charts](data.md#structured-charts) install echarts@6.0.0. For [scientific plots](data.md#scientific-plots-and-layouts) choose plotly.js-dist-min@3.3.1 with WebGL for 3D, or d3@7.9.0 and d3-hexbin@0.2.2 for SVG layouts. Load only the chosen engine in the browser after selection. Keep the source rows on invalid input or engine failure.

## Calculation and SVG

Optional. Install these engines in the same app, then run `node analysis.mjs`. Expect [[2],[1]] for the solution, three packing marks and true for SVG path output. The last check detects a rendered path only. Review [input limits](data.md#constrained-calculation) before substituting data.

**analysis.sh**

~~~~sh
npm install --save-exact mathjs@15.1.1 d3@7.9.0 d3-hexbin@0.2.2 echarts@6.0.0
~~~~

**analysis.mjs**

~~~~js
import { calculate } from '@markflowjs/data/math'
import { layoutMarks } from '@markflowjs/data/layouts'
import { chartOptions } from '@markflowjs/data/charts'

const math = await import('mathjs')
const answer = calculate(math,{op:'solve',matrix:[[2,1],[1,1]],rhs:[5,3]})
console.log(JSON.stringify(answer))
const d3 = await import('d3')
const {hexbin} = await import('d3-hexbin')
const marks = layoutMarks({...d3,hexbin},[[-1,0],[0,4],[0,8]],'packing')
console.log(marks?.length ?? 'Use tuples')
const rows = [{id:'A',amount:100},{id:'B',amount:200}]
const options = chartOptions(rows,'amount','bar')
if (options) {
  const {init} = await import('echarts')
  const chart = init(null,null,{renderer:'svg',ssr:true,width:480,height:240})
  try {
    chart.setOption(options)
    console.log(chart.renderToSVGString().includes('<path'))
  } finally {
    chart.dispose()
  }
} else console.log(rows)
~~~~

## Math on demand

In the temporary app run both engine installs in this command for the combined example. Vite must resolve all imports at build time. At runtime the buttons fetch each renderer separately. Remove the corresponding loader and panel to omit an engine entirely.

**engines.sh**

~~~~sh
npm install --save-exact katex@0.19.2 @mermaid-js/mermaid-base@13.0.0 @mermaid-js/diagram-flowchart@13.0.0
~~~~

Save **Preview.jsx** beside index.html. Run `npx vite` and open the printed address. Expect a tip and two source blocks. Click Fraction for filtered MathML, then Flow for a graph. Block a loader and reload to check that the original text remains. [Edit a formula](https://hbx12.github.io/Markflow/#experiments/math). For [calculation](data.md#constrained-calculation) the host separately supplies mathjs@15.1.1.

**Preview.jsx**

~~~~jsx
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
~~~~

## Mermaid on demand

[Try flowcharts](https://hbx12.github.io/Markflow/#experiments/mermaid). In Preview.jsx change stroke and arrow together. The application owns the palette and renderer ID. Use unique IDs for concurrent diagrams. Never take engine options from Markdown. The [adapter](diagram.md#optional-engines) filters supported edges and SVG. Omit the panel and show the source to disable Mermaid.
