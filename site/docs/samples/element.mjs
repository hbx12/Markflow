import { mountMarkdown } from '@markflowjs/core/dom'
class Reply extends HTMLElement {
  draw = mountMarkdown(this)
}
customElements.define('example-reply', Reply)

export function attach(target) {
  const reply = document.createElement('example-reply')
  target.append(reply)
  return doc => reply.draw(doc)
}
