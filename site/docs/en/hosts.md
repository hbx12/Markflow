# Vue and Svelte examples

[Render formatted Markdown without React](#docs/dom) using the unpublished candidate. The npm 0.1.0 examples below keep the original host bindings.

Start with the [Vanilla application](#docs/vanilla). Stop Vite. Keep vanilla.mjs, the installed packages and the host buttons. Pick one example per app. Both adapters receive real Core documents and display raw block text, including heading markers. These are local experiments with no framework package from Markflow.

## Vue 3 {#vue}

{{run:npm install --save-exact vue@3.5.48}}

Save **vue-view.mjs** next to vanilla.mjs. In vanilla.mjs change the import path from `./view.mjs` to `./vue-view.mjs`. The shallow ref receives a new immutable block array on each update.

{{sample:vue-view.mjs}}

## Svelte 5 {#svelte}

{{run:npm install --save-exact svelte@5.63.0 && npm install -D --save-exact @sveltejs/vite-plugin-svelte@7.4.0}}

Save these three files beside vanilla.mjs. Use **vite.config.mjs** in the fresh example only. Merge the plugin into any existing config. Change the view import in vanilla.mjs to `./svelte-view.mjs`.

{{sample:vite.config.mjs}}

{{sample:Reply.svelte}}

{{sample:svelte-view.mjs}}

## Verify your adapter {#verify}

{{run:npx vite}}

Check Replay, Cancel and the final `## Flight MF 204`. The image tag should remain text. Use framework text bindings, never raw HTML. These examples own the view for one page lifetime. For a routed app, clear the timer and unmount the view on teardown. There is no automatic React component or plugin compatibility.
