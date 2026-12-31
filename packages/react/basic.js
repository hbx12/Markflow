import { createElement as h, Fragment, memo } from 'react'
import { markdown } from './markdown.js'

const Block = memo(function Block({ block, renderBlock, renderText, reading }) {
  if (reading) return markdown(block,undefined,undefined,undefined,true)
  const view = note => markdown(block, renderText, undefined, typeof note === "function" ? note : undefined)
  return renderBlock ? renderBlock(block, view) : view()
})

export function Markflow({ document, headless, renderBlock, renderText, cancelView }) {
  const reading = document.phase === 'cancelled' && cancelView === 'markdown'
  const content = document.blocks.map(block => h(Block, { key: block.key, block, renderBlock, renderText, reading }))
  return headless ? h(Fragment, null, content) : h('div', { className: 'markflow' }, content)
}
