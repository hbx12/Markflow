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
