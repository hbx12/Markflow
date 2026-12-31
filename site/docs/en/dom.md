# Formatted DOM without React

Mount formatted Markdown into an HTML element with `@markflowjs/core/dom`. No React, JSX or stylesheet is required. Compare [Vanilla](#docs/vanilla) and [Vue and Svelte](#docs/hosts) for host-controlled text rendering.

## Create the app {#install}

With Node 24 and npm 11, run `sh dom.sh` and change into the printed folder. This installs only Core and the Vite development server. Use a fresh folder per example.

{{sample:dom.sh}}

## Stream into a container {#stream}

Save **reply.mjs** next to index.html. Run `npx vite`. Select the bold Arabic word while rows arrive, cancel and replay. Expect a heading, list, quote, right-aligned count, code and literal image markup. Only Board is a link. There is no automatic request for the image.

{{sample:reply.mjs}}

Call mountMarkdown once per container. Feed it the latest document returned by Core in order. The view keeps equal nodes in place at the same position. It does not repair selections inside rewritten blocks or guard manual out-of-order renders. Core rejects stale input. Cancellation keeps formatted content and the available code body. Use doc.source for exact copying. The default [React cancellation behavior](#docs/stream/reading) differs.

## Web Component {#element}

Save **element.mjs**. Replace only the mountMarkdown import line in reply.mjs with `import { attach } from './element.mjs'`. Register the element once. The example owns its light DOM.

{{sample:element.mjs}}

## Vue {#vue}

Install Vue in the plain DOM app. Save **vue-dom.mjs** and replace the same import line with `import { attach } from './vue-dom.mjs'`. Vue mounts an empty container. Markflow alone updates its children.

{{run:npm install --save-exact vue@3.5.48}}

{{sample:vue-dom.mjs}}

## Svelte {#svelte}

In another DOM app install Svelte and its plugin. Save **vite.config.mjs** from the [Svelte setup](#docs/hosts/svelte), **Dom.svelte** and **svelte-dom.mjs**. Replace the import with `import { attach } from './svelte-dom.mjs'` and restart Vite.

{{run:npm install --save-exact svelte@5.63.0 && npm install -D --save-exact @sveltejs/vite-plugin-svelte@7.4.0}}

{{sample:Dom.svelte}}

{{sample:svelte-dom.mjs}}

## Ownership and limits {#limits}

Use only Core documents. HTML stays text, images become descriptions, task markers are literal and component fences remain code. HTTP, HTTPS, mailto and relative links are allowed subject to syntax checks. A link is not a trusted destination. The host owns routing, CSS, scrolling, clipboard, limits and cleanup. Stop timers and dispose of the framework instance on teardown. These are browser mounts, not SSR hydration, native Vue or Svelte renderers or React controls.

{{types:core/dom}}
