import { applyInput } from './index.js'

export function createInspector() {
  const history = []

  function record(doc, outcome, elapsed) {
    const states = doc.blocks.slice(0, 20).map(({ state }) =>
      ['open', 'ready', 'fallback'].includes(state) ? state : 'unknown')
    history.push(Object.freeze({
      outcome,
      phase: ['streaming', 'finished', 'cancelled'].includes(doc.phase) ? doc.phase : 'unknown',
      diagnostic: ['gap', 'conflict'].includes(doc.diagnostic) ? doc.diagnostic : null,
      elapsedMs: Math.min(60000, Math.round(elapsed * 100) / 100),
      states: Object.freeze(states),
      omitted: doc.blocks.length - states.length,
    }))
    if (history.length > 16) history.shift()
  }

  return Object.freeze({
    applyInput(doc, input) {
      const start = performance.now()
      let next
      try {
        next = applyInput(doc, input)
      } catch (error) {
        record(doc, 'error', performance.now() - start)
        throw error
      }
      record(next, next === doc ? 'ignored' : next.diagnostic ? 'blocked' : 'applied', performance.now() - start)
      return next
    },
    events: () => Object.freeze(history.slice()),
    exportJSON: () => JSON.stringify(history),
    clear() { history.length = 0 },
  })
}
