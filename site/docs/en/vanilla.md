# Vanilla JavaScript & TypeScript

[Render formatted Markdown without React](#docs/dom) using the unpublished candidate. The npm 0.1.0 examples below keep the original host bindings.

Use Markflow without React or JSX. Core turns Markdown into an immutable document. Your renderer decides which nodes to create. Data can compute a result from ordinary rows without importing Core.

## Install Core and Data from npm {#install}

Use Node 24, npm 11 and a POSIX shell such as Git Bash. Keep the printed Vite application directory. This setup does not install React.

{{sample:vanilla.sh}}

## Map blocks to DOM nodes {#view}

Save **view.mjs** next to index.html. The host maps a plain heading to h2. Other blocks and cancellation fallbacks display the original Markdown as text. The renderer uses fixed tags and textContent. It never interprets HTML or executes instructions.

{{sample:view.mjs}}

## Stream a reply {#stream}

Save **vanilla.mjs** in the same directory. A local timer delivers fragments. A new generation and the run identity guard prevent an old timer from updating a replay. Buttons belong to the host. The average uses a separate trusted dataset.

{{sample:vanilla.mjs}}

{{run:npx vite}}

Open the printed URL. Expect **Flight MF 204**, a right-to-left paragraph with البوابة B4, a literal image tag and **Average: 75.00**. No image request should occur. Replay, then cancel before completion. The prefix stays literal and the status reads cancelled. Replay again to reach finished. Stop Vite with Ctrl+C.

## Check types {#types}

Save **typed.mts** beside vanilla.mjs. Document here means the Core type, distinct from the browser DOM. Narrow the Ratio union before using decimal.

{{sample:typed.mts}}

{{run:npx tsc --strict --noEmit --target es2022 --module nodenext typed.mts && node typed.mts}}

With Node 24 expect `finished البوابة B4 75.00`. See [Core events](#docs/core/apply) and [Data results](#docs/data).

## Own the presentation {#limits}

The small renderer replaces nodes and does not preserve selections. Tables and inline formatting remain Markdown. Add explicit mappings for more node types and keep stable nodes by block key when needed. The [React renderer](#docs/start) supplies its own components, copy controls, optional highlighting adapter and selection handling. Headless still uses React. These UI features do not come with Core. Try [Vue or Svelte](#docs/hosts) with the same events.
