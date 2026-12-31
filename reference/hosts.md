# Vue and Svelte examples

Markflow 0.2.0-rc.0 · Unpublished source · npm starters use 0.1.0 · [Reference](index.md)

[Render formatted Markdown without React](dom.md) using the unpublished candidate. The npm 0.1.0 examples below keep the original host bindings.

Start with the [Vanilla application](vanilla.md). Stop Vite. Keep vanilla.mjs, the installed packages and the host buttons. Pick one example per app. Both adapters receive real Core documents and display raw block text, including heading markers. These are local experiments with no framework package from Markflow.

## Vue 3

**Terminal**

~~~~sh
npm install --save-exact vue@3.5.48
~~~~

Save **vue-view.mjs** next to vanilla.mjs. In vanilla.mjs change the import path from `./view.mjs` to `./vue-view.mjs`. The shallow ref receives a new immutable block array on each update.

**vue-view.mjs**

~~~~js
import { createApp, h, shallowRef } from 'vue/dist/vue.runtime.esm-browser.js'

export function attach(target) {
  const blocks = shallowRef([])
  createApp({
    setup: () => () => blocks.value.map(block =>
      h('pre', { key: block.key, dir: 'auto' }, block.raw))
  }).mount(target)
  return doc => { blocks.value = doc.blocks }
}
~~~~

## Svelte 5

**Terminal**

~~~~sh
npm install --save-exact svelte@5.63.0 && npm install -D --save-exact @sveltejs/vite-plugin-svelte@7.4.0
~~~~

Save these three files beside vanilla.mjs. Use **vite.config.mjs** in the fresh example only. Merge the plugin into any existing config. Change the view import in vanilla.mjs to `./svelte-view.mjs`.

**vite.config.mjs**

~~~~js
import { svelte } from '@sveltejs/vite-plugin-svelte'

export default { plugins: [svelte()] }
~~~~

**Reply.svelte**

~~~~svelte
<script>
  let { blocks } = $props()
</script>

{#each $blocks as block (block.key)}
  <pre dir="auto">{block.raw}</pre>
{/each}
~~~~

**svelte-view.mjs**

~~~~js
import { mount } from 'svelte'
import { writable } from 'svelte/store'
import Reply from './Reply.svelte'

export function attach(target) {
  const blocks = writable([])
  mount(Reply, { target, props: { blocks } })
  return doc => blocks.set(doc.blocks)
}
~~~~

## Verify your adapter

**Terminal**

~~~~sh
npx vite
~~~~

Check Replay, Cancel and the final `## Flight MF 204`. The image tag should remain text. Use framework text bindings, never raw HTML. These examples own the view for one page lifetime. For a routed app, clear the timer and unmount the view on teardown. There is no automatic React component or plugin compatibility.
