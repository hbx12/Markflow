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
