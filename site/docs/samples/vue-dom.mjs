import { createApp, h } from 'vue/dist/vue.runtime.esm-browser.js'
import { mountMarkdown } from '@markflowjs/core/dom'

export function attach(target) {
  const app = createApp({ render: () => h('div') })
  const view = app.mount(target)
  return mountMarkdown(view.$el)
}
