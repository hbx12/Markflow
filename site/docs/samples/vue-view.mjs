import { createApp, h, shallowRef } from 'vue/dist/vue.runtime.esm-browser.js'

export function attach(target) {
  const blocks = shallowRef([])
  createApp({
    setup: () => () => blocks.value.map(block =>
      h('pre', { key: block.key, dir: 'auto' }, block.raw))
  }).mount(target)
  return doc => { blocks.value = doc.blocks }
}
