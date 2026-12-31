# Formatted DOM without React

Markflow 0.2.0-rc.0 · Unpublished source · npm starters use 0.1.0 · [Reference](index.md)

**Unpublished candidate only.** The npm 0.1.0 [Vanilla](vanilla.md) and [Vue and Svelte](hosts.md) examples use host text mappings. Here one optional Core module mounts into a dedicated HTML element. No React, JSX, framework plugin or stylesheet is required.

## Create the app

On the feature/optional-modules branch save **dom.sh** outside the checkout. Run it with sh from the project root using Node 24 and npm 11. Change into the printed folder. This packs only Core. Use a fresh folder per example.

**dom.sh**

~~~~sh
set -eu
app=$(mktemp -d)
npm pack ./packages/core --ignore-scripts --pack-destination "$app"
cd "$app"
pwd
npm init -y
npm install --ignore-scripts ./markflowjs-core-0.2.0-rc.0.tgz
npm install -D vite@8.4.6
echo '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><main></main><script type="module" src="./reply.mjs"></script>' > index.html
~~~~

## Stream into a container

Save **reply.mjs** next to index.html. Run `npx vite`. Select the bold Arabic word while rows arrive, cancel and replay. Expect a heading, list, quote, right-aligned count, code and literal image markup. Only Board is a link. There is no automatic request for the image.

**reply.mjs**

~~~~js
import { createDocument, applyInput } from '@markflowjs/core'
import { mountMarkdown as attach } from '@markflowjs/core/dom'

const main = document.querySelector('main')
const target = document.createElement('article')
const status = document.createElement('output')
const draw = attach(target)
const parts = [
  '## Gate B4\n\nالبوابة **مفتوحة** · `MF 204`\n\n',
  '- [Board](https://example.org/)\n- [Blocked](javascript:void)\n\n> *Ready*\n\n',
  '| Gate | Count |\n| --- | ---: |\n| B4 | 3 |\n\n',
  '~~~js\nconst x = 2',
  '\n~~~\n\n<img src="/blocked">\n\n![Map](/blocked)'
]
let doc, generation = 0, index, timer
function send(id, kind, text) {
  doc = applyInput(doc,{...id,seq:doc.seq+1,kind,text})
  draw(doc)
  status.textContent = doc.phase
}
function replay() {
  clearTimeout(timer)
  const id = {messageId:'reply',generation:++generation}
  doc = createDocument(id)
  index = 0
  function tick() {
    if (doc.generation !== id.generation || doc.phase !== 'streaming') return
    if (index === parts.length) return send(id,'finish')
    send(id,'append',parts[index++])
    timer = setTimeout(tick,500)
  }
  tick()
}
function cancel() {
  clearTimeout(timer)
  send({messageId:'reply',generation},'cancel')
}
for (const [label,handler] of [['Replay',replay],['Cancel',cancel]]) {
  const button = document.createElement('button')
  button.textContent = label
  button.onclick = handler
  main.append(button)
}
main.append(status,target)
replay()
~~~~

Call mountMarkdown once per container. Feed it the latest document returned by Core in order. The view keeps equal nodes in place at the same position. It does not repair selections inside rewritten blocks or guard manual out-of-order renders. Core rejects stale input. Cancellation keeps formatted content and the available code body. Use doc.source for exact copying. The default [React cancellation behavior](stream.md#keep-reading-after-cancel) differs.

## Web Component

Save **element.mjs**. Replace only the mountMarkdown import line in reply.mjs with `import { attach } from './element.mjs'`. Register the element once. The example owns its light DOM.

**element.mjs**

~~~~js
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
~~~~

## Vue

Install Vue in the plain DOM app. Save **vue-dom.mjs** and replace the same import line with `import { attach } from './vue-dom.mjs'`. Vue mounts an empty container. Markflow alone updates its children.

**Terminal**

~~~~sh
npm install --save-exact vue@3.5.48
~~~~

**vue-dom.mjs**

~~~~js
import { createApp, h } from 'vue/dist/vue.runtime.esm-browser.js'
import { mountMarkdown } from '@markflowjs/core/dom'

export function attach(target) {
  const app = createApp({ render: () => h('div') })
  const view = app.mount(target)
  return mountMarkdown(view.$el)
}
~~~~

## Svelte

In another DOM app install Svelte and its plugin. Save **vite.config.mjs** from the [Svelte setup](hosts.md#svelte-5), **Dom.svelte** and **svelte-dom.mjs**. Replace the import with `import { attach } from './svelte-dom.mjs'` and restart Vite.

**Terminal**

~~~~sh
npm install --save-exact svelte@5.63.0 && npm install -D --save-exact @sveltejs/vite-plugin-svelte@7.4.0
~~~~

**Dom.svelte**

~~~~svelte
<script>
  import { mountMarkdown } from '@markflowjs/core/dom'
  let root
  let render
  export function draw(doc) {
    render ??= mountMarkdown(root)
    render(doc)
  }
</script>
<div bind:this={root}></div>
~~~~

**svelte-dom.mjs**

~~~~js
import { mount, flushSync } from 'svelte'
import Dom from './Dom.svelte'

export function attach(target) {
  const component = mount(Dom, { target })
  flushSync()
  return doc => component.draw(doc)
}
~~~~

## Ownership and limits

Use only Core documents. HTML stays text, images become descriptions, task markers are literal and component fences remain code. HTTP, HTTPS, mailto and relative links are allowed subject to syntax checks. A link is not a trusted destination. The host owns routing, CSS, scrolling, clipboard, limits and cleanup. Stop timers and dispose of the framework instance on teardown. These are browser mounts, not SSR hydration, native Vue or Svelte renderers or React controls.

**@markflowjs/core/dom · TypeScript**

~~~~ts
import type { Document } from './index.js'
/** Owns the children of an empty HTML container. Feed ordered Core snapshots. */
export function mountMarkdown(root: HTMLElement): (document: Document) => void
~~~~
