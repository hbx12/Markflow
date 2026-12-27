# Vanilla JavaScript & TypeScript

Markflow 0.0.0 · Local development snapshot · Unpublished · [Reference](index.md)

Use Markflow without React or JSX. Core turns Markdown into an immutable document. Your renderer decides which nodes to create. Data can compute a result from ordinary rows without importing Core.

## Install two archives

From the checkout root, use Node 24, npm 11 and a POSIX shell such as Git Bash. This creates a temporary Vite application using local 0.0.0 archives. Keep the printed directory. Only the tools and third-party dependencies need a registry or warm cache.

**vanilla.sh**

~~~~sh
app=$(mktemp -d)
npm pack ./packages/core ./packages/data --pack-destination "$app"
cd "$app"
pwd
npm init -y
npm install ./markflowjs-core-0.0.0.tgz ./markflowjs-data-0.0.0.tgz
npm install -D vite@8.4.6 typescript@5.9.3
echo '<!doctype html><html lang="en"><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><title>Local stream</title><main></main><script type="module" src="./vanilla.mjs"></script></html>' > index.html
~~~~

## Map blocks to DOM nodes

Save **view.mjs** next to index.html. The host maps a plain heading to h2. Other blocks and cancellation fallbacks display the original Markdown as text. The renderer uses fixed tags and textContent. It never interprets HTML or executes instructions.

**view.mjs**

~~~~js
export function attach(target) {
  return doc => {
    const nodes = doc.blocks.map(({ data, state, raw }) => {
      // Only map a plain, single-text heading. Preserve everything else.
      const heading = state !== 'fallback' && data.type === 'heading' &&
        data.children.length === 1 && data.children[0].type === 'text'
      const node = document.createElement(heading ? 'h2' : 'pre')
      node.dir = 'auto'
      node.style.whiteSpace = 'pre-wrap'
      node.textContent = heading ? data.children[0].value : raw
      return node
    })
    target.replaceChildren(...nodes)
  }
}
~~~~

## Stream a reply

Save **vanilla.mjs** in the same directory. A local timer delivers fragments. A new generation and the run identity guard prevent an old timer from updating a replay. Buttons belong to the host. The average uses a separate trusted dataset.

**vanilla.mjs**

~~~~js
import { createDocument, applyInput } from '@markflowjs/core'
import { ratioOfSums } from '@markflowjs/data'
import { attach } from './view.mjs'

const root = document.querySelector('main')
const parts = ['## Flight ', 'MF 204\n\n', 'البوابة ', 'B4\n\n',
  '<img src="/blocked" onerror="alert(1)">']
const target = document.createElement('article')
const draw = attach(target)
const status = document.createElement('output')
const replay = document.createElement('button')
const cancel = document.createElement('button')
replay.textContent = 'Replay'
cancel.textContent = 'Cancel'

// Host data is independent of Markdown and never read from model output.
const rows = [{ id: 'a', amount: 100, orders: 1 }, { id: 'b', amount: 200, orders: 3 }]
const ratio = ratioOfSums(rows, 'amount', 'orders')
const summary = document.createElement('p')
summary.textContent = ratio.status === 'ready' ? 'Average: ' + ratio.decimal : ratio.status
root.append(replay, cancel, status, target, summary)

let generation = 0
let current
function start() {
  clearTimeout(current?.timer)
  const id = { messageId: 'flight', generation: ++generation }
  const run = { doc: createDocument(id), index: 0 }
  current = run

  function send(kind, text) {
    if (run !== current || run.doc.phase !== 'streaming') return
    run.doc = applyInput(run.doc, { ...id, seq: run.doc.seq + 1, kind, text })
    draw(run.doc)
    status.textContent = run.doc.phase
    cancel.disabled = kind !== 'append'
  }
  function tick() {
    if (run !== current || run.doc.phase !== 'streaming') return
    if (run.index === parts.length) return send('finish')
    send('append', parts[run.index++])
    run.timer = setTimeout(tick, 400)
  }
  cancel.onclick = () => {
    clearTimeout(run.timer)
    send('cancel')
  }
  tick()
}
replay.onclick = start
start()
~~~~

**Terminal**

~~~~sh
npx vite
~~~~

Open the printed URL. Expect **Flight MF 204**, a right-to-left paragraph with البوابة B4, a literal image tag and **Average: 75.00**. No image request should occur. Replay, then cancel before completion. The prefix stays literal and the status reads cancelled. Replay again to reach finished. Stop Vite with Ctrl+C.

## Check types

Save **typed.mts** beside vanilla.mjs. Document here means the Core type, distinct from the browser DOM. Narrow the Ratio union before using decimal.

**typed.mts**

~~~~ts
import { createDocument, applyInput, type Document, type Input } from '@markflowjs/core'
import { ratioOfSums, type Row, type Ratio } from '@markflowjs/data'

function receive(doc: Document, event: Input): Document {
  return applyInput(doc, event)
}

const id = { messageId: 'flight', generation: 1 }
let doc = createDocument(id)
doc = receive(doc, { ...id, seq: 1, kind: 'append', text: 'البوابة B4' })
doc = receive(doc, { ...id, seq: 2, kind: 'finish' })

const rows: Row[] = [{ id: 'a', amount: 150, orders: 2 }]
const result: Ratio = ratioOfSums(rows, 'amount', 'orders')
console.log(doc.phase, doc.source, result.status === 'ready' ? result.decimal : result.status)
~~~~

**Terminal**

~~~~sh
npx tsc --strict --noEmit --target es2022 --module nodenext typed.mts && node typed.mts
~~~~

With Node 24 expect `finished البوابة B4 75.00`. See [Core events](core.md#applyinput) and [Data results](data.md).

## Own the presentation

The small renderer replaces nodes and does not preserve selections. Tables and inline formatting remain Markdown. Add explicit mappings for more node types and keep stable nodes by block key when needed. The [React renderer](start.md) supplies its own components, copy controls, optional highlighting adapter and selection handling. Headless still uses React. These UI features do not come with Core. Try [Vue or Svelte](hosts.md) with the same events.
