# Build a mini chat

Markflow · npm 0.2.0 · source 0.3.0 · TypeScript and runnable examples · [Reference](index.md)

Use the [starter app](start.md). This exercise simulates an assistant locally with a fixed flight reply. No inference runs and the question stays in your browser.

## Design the lifecycle

Keep the current run in a ref so timer callbacks can reject obsolete work. Give every attempt a fresh generation, render the document from each append, then finish exactly once. Save only completed replies as display snapshots.

## Wire the client

Replace the contents of **main.jsx** with this file and run `npx vite`. The example uses a single active reply. A production transport also needs an abort signal and server-side authorization.

**chat.jsx**

~~~~jsx
import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createDocument, applyInput } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { snapshotMessage, ArchivedMessage } from '@markflowjs/react/message'
import '@markflowjs/react/theme.css'

function Chat() {
  const active = useRef(null)
  const [doc, show] = useState(null)
  const [problem, report] = useState('')
  const [history, save] = useState([])
  const [question, edit] = useState('Where is my gate?')
  const busy = doc?.phase === 'streaming'
  useEffect(() => () => clearInterval(active.current?.timer), [])

  function end(run, kind, problem = '') {
    if (run !== active.current || run.doc.phase !== 'streaming') return
    clearInterval(run.timer)
    run.doc = applyInput(run.doc, { ...run.id, kind, seq: run.doc.seq + 1 })
    show(run.doc)
    report(problem)
  }

  function start(prompt) {
    const previous = active.current
    if (previous?.doc.phase === 'streaming' || !prompt.trim()) return
    if (previous?.doc.phase === 'finished') {
      const receipt = snapshotMessage({ ...previous.id, parts: [
        { id: 'answer', kind: 'text', markdown: previous.doc.source }
      ] })
      save(items => [...items, receipt])
    }
    const id = { messageId: 'reply', generation: (previous?.id.generation ?? 0) + 1 }
    const run = { id, prompt, doc: createDocument(id), index: 0 }
    active.current = run
    report('')
    show(run.doc)
    const parts = ['## Flight ', 'MF 204\n\n', 'البوابة ', '**B', '4**', '\n\n', 'Boarding ', 'at 18:30.']
    run.timer = setInterval(() => {
      if (active.current !== run || run.doc.phase !== 'streaming') return
      if (run.index === parts.length) return end(run, 'finish')
      try {
        if (prompt === '/fail' && run.index === 2) throw Error('Offline')
        run.doc = applyInput(run.doc, {
          ...id, seq: run.doc.seq + 1, kind: 'append', text: parts[run.index++]
        })
        show(run.doc)
      } catch {
        end(run, 'cancel', 'Stream failed. Edit the question or retry.')
      }
    }, 350)
  }

  return <main>
    {history.map(snapshot => <section key={snapshot.generation}>
      <strong>History</strong>
      <ArchivedMessage snapshot={snapshot} />
    </section>)}
    <form onSubmit={e => { e.preventDefault(); start(question) }}>
      <input aria-label="Question" dir="auto" value={question}
        onChange={e => edit(e.target.value)} />
      <button disabled={busy || !question.trim()}>Send</button>
    </form>
    <button disabled={!busy} onClick={() => end(active.current, 'cancel')}>Cancel</button>
    <button disabled={busy || !doc} onClick={() => start(active.current.prompt)}>Retry</button>
    <p role="status">{problem || doc?.phase || 'Ready'}</p>
    {doc && <article>
      <p dir="auto">{active.current.prompt}</p>
      <Markflow document={doc} copy />
    </article>}
  </main>
}

createRoot(document.getElementById('root')).render(<Chat />)
~~~~

## Try all four paths

1. Press **Send**. Watch the bold marker close around B4. The status changes from streaming to finished.

2. Send again. The completed reply moves to History. Press **Cancel** before the next reply finishes. Its prefix stays readable as literal source and stops growing.

3. **Retry** starts a new generation for the same question. Old timers cannot append to it.

4. Send `/fail` to trigger a deterministic failure. Retry repeats that failure. Edit the question and press Send to recover. Reloading clears this in-memory history.

## Replace the timer

Forward deltas as append events or use snapshots for cumulative messages. Cancel both the document and the transport on interruption. Keep tool results on [separate host channels](messages.md).
