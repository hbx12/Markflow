import { Copy } from './copy.js'
import { markdown } from './markdown.js'
import { readDiagram, iconParts } from '@markflowjs/core/semantic'
import { iconView, diagramView, StepPlayer } from './semantic.js'
import { cloneElement, Component, createElement as h, Fragment, memo } from 'react'
import { captureSelection, restoreSelection } from './selection.js'

function renderBlockContent(block, renderIcon, renderDiagram, renderText, steps, note) {
  if (block.state === 'fallback') return h('pre', { dir: 'auto' }, block.raw)
  const graph = readDiagram(block, { steps: true })
  if (graph?.steps && steps !== false) return h(StepPlayer, { key: block.raw, graph, renderDiagram, renderIcon, steps })
  if (graph) return diagramView(graph, renderDiagram, renderIcon)
  return markdown(block, renderText, (value, raw) =>
    iconParts(value, raw).map((part, key) => typeof part === 'string'
      ? part : h(Fragment, { key }, iconView(part, renderIcon))), note)
}

// Unchanged blocks keep their DOM nodes and refs as the tail grows.
const BlockView = memo(function BlockView({ block, reading, roots, renderBlock, renderIcon, renderDiagram, renderText, steps, copy, codeHeader }) {
  let kind
  function defaultView(note) {
    const view = reading ? markdown(block, undefined, undefined, undefined, true) : renderBlockContent(block, renderIcon, renderDiagram, renderText, steps, typeof note === "function" ? note : undefined)
    if ((copy || codeHeader) && (reading || block.state !== 'fallback')) {
      if (view?.type === 'pre' && block.data.type === 'code') kind = 'code'
      if (view?.type === 'table') kind = 'table'
    }
    if (typeof view?.type !== 'string') return view
    const element = cloneElement(view, { ref: node => {
      if (node) roots.set(block.key, node)
      else roots.delete(block.key)
    } })
    return view.type === 'table' ? h('div', { 'data-markflow-table': '' }, element) : element
  }
  const output = !reading && renderBlock ? renderBlock(block, defaultView) : defaultView()
  if (!output || !kind) return output
  const control = copy && copy[kind] !== false ? h(Copy, {
    key: kind, kind, options: copy, open: block.state === 'open',
    text: kind === 'table' ? block.raw : block.data.value,
  }) : null
  if (codeHeader && kind === 'code' && output.type === 'pre' && typeof block.data.lang === 'string' && block.data.lang) {
    const label = typeof codeHeader === 'function' ? codeHeader(block.data.lang, block) : block.data.lang
    if (label != null && label !== false) {
      return h(Fragment, null,
        h('div', { 'data-markflow-code-header': '' }, h('bdi', null, label), control),
        output)
    }
  }
  return control ? h(Fragment, null, output, control) : output
})

// Read the old DOM just before React commits. Ref callbacks update the roots
// before componentDidUpdate, without introducing a wrapper in headless mode.
class DocumentView extends Component {
  roots = new Map()

  getSnapshotBeforeUpdate(previous) {
    return captureSelection(previous.document, this.props.document, this.roots, this.props.cancelView === 'markdown')
  }

  componentDidUpdate(_props, _state, snapshot) {
    restoreSelection(snapshot, this.props.document, this.roots)
  }

  render() {
    const { document, headless, renderBlock, renderIcon, renderDiagram, renderText, steps } = this.props
    // Cancelled reading uses only the inert Markdown path, never host factories.
    const reading = document.phase === 'cancelled' && this.props.cancelView === 'markdown'
    const tools = !headless && this.props.copy
    const copy = reading && tools?.renderIcon ? {...tools,renderIcon:undefined} : tools
    const codeHeader = !headless && (reading ? !!this.props.codeHeader : this.props.codeHeader)
    const content = document.blocks.map(block =>
      h(BlockView, { key: block.key, block, reading, roots: this.roots, copy, codeHeader, renderBlock, renderIcon, renderDiagram, renderText, steps }))
    return headless ? h(Fragment, null, content) : h('div', { className: 'markflow' }, content)
  }
}

export function Markflow(props) {
  return h(DocumentView, props)
}
