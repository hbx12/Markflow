<h1 align="center"><img src="site/mark.svg" width="38" alt=""> Markflow</h1>

<p align="center"><strong>Render Markdown as it arrives. Keep every character of the source.</strong></p>

<p align="center">
  <a href="README.ar.md" lang="ar" dir="rtl">العربية</a> ·
  <a href="https://hbx12.github.io/Markflow/">Website</a> ·
  <a href="https://hbx12.github.io/Markflow/#docs/start">Docs</a> ·
  <a href="reference/index.md">API reference</a> ·
  <a href="https://hbx12.github.io/Markflow/#play">Playground</a> ·
  <a href="#stream-your-first-reply">Quickstart</a> ·
  <a href="reference/chat.md">Build a chat</a> ·
  <a href="CONTRIBUTING.md">Contribute</a> ·
  <a href="SECURITY.md">Security</a> ·
  <a href="LICENSE">Apache 2.0</a>
</p>

Markflow is a streaming Markdown engine for JavaScript and TypeScript. It keeps the source and the parsed document together as an AI chat reply arrives, even when a chunk ends halfway through a link or code fence.

**0.2.0 on npm** · [Core](https://www.npmjs.com/package/@markflowjs/core) · [Data](https://www.npmjs.com/package/@markflowjs/data) · [React](https://www.npmjs.com/package/@markflowjs/react) · [Try Core](#stream-your-first-reply)

[![Monthly npm downloads for @markflowjs/core](https://img.shields.io/npm/dm/%40markflowjs%2Fcore?label=%40markflowjs%2Fcore%20downloads)](https://www.npmjs.com/package/@markflowjs/core)

**Quick install for React 18.3.1 or 19**

```sh
npm install @markflowjs/core @markflowjs/react
```

<details>
<summary>Via npx using the latest npm CLI</summary>

```sh
npx npm@latest install @markflowjs/core @markflowjs/react
```

</details>

Core only: `npm install @markflowjs/core`. [Data](reference/data.md) is optional.

[Build a standalone app with npm](reference/preview.md) to try [formatted Markdown without React](reference/dom.md), [reader integrations and replay](reference/readers.md), [reading after cancel](reference/stream.md#keep-reading-after-cancel), [technical Markdown](reference/formats.md), [host extensions](reference/extensions.md), [math and Mermaid](reference/preview.md#math-on-demand) and [tables and plots](reference/preview.md#tables-and-plots).

The examples use synthetic replies and need no model account.

[![A user asks about cache hits. The reply includes a Markdown table and highlighted TypeScript.](assets/markflow.webp)](#watch-a-reply-take-shape)

### Pick a starting point

- **I receive text chunks.** [Append a delta or replace a snapshot](reference/stream.md), then inspect the source when a reply is cancelled.
- **I’m building a React chat.** [Render the first message](reference/start.md), [add retry and history](reference/chat.md) or [connect an AI SDK text stream](reference/sdk.md).
- **I own the UI.** [Use a DOM renderer without React](reference/vanilla.md) or [override individual React blocks](reference/styles.md).
- **I’m migrating.** [Compare renderer contracts](reference/migrate.md) and check [supported behavior](reference/compatibility.md).

## What you can build

[Icon library for 0.3.0 source](reference/icons.md) · Choose from 1,456 optional Lucide glyphs for inline text and diagram nodes. The five built-ins need no extra import. The npm 0.2.0 starter below supports built-ins only.

| Capability | How it works |
| --- | --- |
| **Streaming chat** | [Typed events](reference/stream.md) append deltas or replace cumulative snapshots. Finish or cancel a generation, start a fresh one to retry, and [replay saved replies](reference/chat.md). Inspect transitions with the [optional inspector](reference/inspector.md). |
| **Multilingual Markdown** | Render headings, lists, quotes, links, inline code and GFM tables and tasks. [Arabic, RTL and mixed text](reference/formats.md) can share a reply with left-to-right code. Keep the original Markdown for copy and history. |
| **Code and tables** | [Optional Shiki](reference/highlight.md) colors supported languages while a fence is open. Unknown languages stay readable. Enable language headers and [copy controls](reference/copy.md) for raw code and Markdown tables. |
| **Your own interface** | Choose [theme variables, custom block rendering or headless output](reference/styles.md). Use the [basic React entry](reference/react.md) for a smaller rendering surface. Core and Data work independently of React. |
| **Interactive responses** | Add [semantic icons and step diagrams](reference/diagram.md), register [trusted components](reference/extensions.md) and let the host [approve or reject requests](reference/actions.md). Restore [sources and tool results](reference/messages.md) without repeating actions. |
| **Reports** | [Data](reference/data.md) validates rows and supports sorting, projection and ratios. Your application owns chart drawing and filter controls. |

## Watch a reply take shape

This recording comes from a standalone React app installed from the three local archives. In this synthetic conversation, the assistant streams a table and a TypeScript function. Watch the copy icon change before the TypeScript block closes, then follow the request through three nodes.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="site/public/media/stream.webp">
  <img src="assets/stream.gif" width="1152" alt="A TypeScript block gains syntax colors while still open. After it finishes, the diagram advances from browser to edge to origin.">
</picture>

[Replay the silent clip · 12 seconds](site/public/media/stream.mp4) · [Inspect the still frame](site/public/media/stream.webp) · [Enable highlighting](reference/highlight.md)

![A follow-up question about cache misses, answered with an interactive request diagram in a light chat view](assets/request-path.webp)

The chat app changes the accent, corners and background for the second turn. Markflow renders the replies, copy buttons and diagram controls. The first reply uses two sample rows from Data. The combined hit ratio is (72 + 18) / (80 + 20) = **0.90**.

## Website and playground

Explore the [Markflow website](https://hbx12.github.io/Markflow/) in English or Arabic. Read the [getting started guide](https://hbx12.github.io/Markflow/#docs/start), paste Markdown into the [playground](https://hbx12.github.io/Markflow/#play), or try [14 interactive experiments](https://hbx12.github.io/Markflow/#experiments). The [side-by-side comparison](https://hbx12.github.io/Markflow/#compare) sends identical chunks to Markflow and Streamdown.

## Stream your first reply

Use **Node.js 24 and npm 11** in Bash or PowerShell. Start with Core alone in a new folder.

```sh
mkdir reply-demo
cd reply-demo
npm init -y
npm install @markflowjs/core
```

Save this as `reply.mjs` in that folder and run `node reply.mjs`.

```js
import { createDocument, applyInput } from '@markflowjs/core'

const revision = { messageId: 'flight', generation: 1 }
let doc = createDocument(revision)
for (const text of ['البوابة **', 'B4**']) {
  doc = applyInput(doc, { ...revision, kind: 'append', seq: doc.seq + 1, text })
}
doc = applyInput(doc, { ...revision, kind: 'finish', seq: doc.seq + 1 })
console.log(doc.phase, doc.source)
```

Expect `finished البوابة **B4**`. The stars stay in the source. A Markdown renderer shows **B4** in bold. Use [snapshot events](reference/stream.md) if the transport repeats the full reply. Core can reuse a stable prefix on append. Long paragraphs and snapshots can still require a full parse. Measure long replies in your own application.

## Formatted Markdown without React

In a browser module, mount once into a dedicated element and pass the latest document on each [stream update](reference/dom.md). Only Core is required.

```js
import { parseDocument } from '@markflowjs/core'
import { mountMarkdown } from '@markflowjs/core/dom'

const render = mountMarkdown(document.body.appendChild(document.createElement('article')))
render(parseDocument('## Gate B4\n\nالبوابة **مفتوحة**'))
```

If you implement the TypeScript `Extensions` interface, add `scope` and `capabilities` or use `createExtensions()`. See [upgrade and rollback](reference/preview.md#upgrade-and-rollback).

## Arabic, RTL and custom rendering

This example uses React 19 with matching Core and React renderer versions. Data is optional.

```sh
npm install @markflowjs/core @markflowjs/react react react-dom
```

In the [React starter](reference/start.md), save this as `Reply.jsx` and render `<Reply />` from `main.jsx`. The host sets the reading direction and language. Paragraphs detect their own direction and code stays LTR.

```jsx
import React from 'react'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import '@markflowjs/react/theme.css'

export default function Reply() {
  const doc = parseDocument('## حالة الطلب\n\nتم إرسال **B4** بنجاح.\n\n~~~js\nconst gate = "B4"\n~~~')
  return (
    <section lang="ar" dir="rtl" style={{
      '--markflow-accent': '#6741c4',
      '--markflow-radius': '12px',
      '--markflow-font': '1rem/1.8 system-ui, sans-serif'
    }}>
      <Markflow document={doc} codeHeader copy />
    </section>
  )
}
```

Set panel, border, text, code and focus colors on the same parent. Omit `copy` or `codeHeader` to remove those controls. Pass `steps={false}` to hide playback controls. Use `renderBlock` for a trusted replacement or `headless` to omit the wrapper and native copy UI. Highlighting requires a [separate adapter](reference/highlight.md). The example above uses plain code.

## Choose your rendering path

| Layer | What it owns | Where to start |
| --- | --- | --- |
| [Core](packages/core/README.md) | Immutable documents, revisions, stream events and cancellation | [API](reference/core.md) · [Document contract](docs/en/contract.md) |
| [React](packages/react/README.md) | Optional React 18.3.1 or 19 view with an exact Core peer | [First render](reference/start.md) · [Copy controls](reference/copy.md) |
| [Data](packages/data/README.md) | Independent typed rows, projections, sorting and ratios | [Report example](reference/data.md) |
| Your application | Theme, custom blocks, trusted actions, permissions and tool results | [Styles and headless mode](reference/styles.md) · [Safety](reference/safety.md) |

In the [React starter](reference/start.md), render each updated document with `<Markflow document={doc} />`. For formatted browser output, call `mountMarkdown(element)` once and pass each updated document to the returned function. Use `element.textContent = doc.source` for a literal view. Never grant action permissions from Markdown.

For Vue and Svelte, choose [host text bindings](reference/hosts.md) or the [formatted DOM integration](reference/dom.md). Load `@markflowjs/react/math` and `@markflowjs/react/mermaid` with [host-supplied engines](reference/preview.md#math-on-demand) only when needed. See [compatibility](reference/compatibility.md).

## Verify the archives and tutorial

Follow the [test setup](CONTRIBUTING.md#test-your-change) in a trusted checkout. Run `python3 scripts/check.py --packages` for unit and archive checks or `python3 scripts/check.py` for the full browser and consumer journey. The full run replaces the browser clipboard.

The [reference index](reference/index.md) includes expanded samples and declarations for developers and agents. Use [Context7](https://context7.com/hbx12/markflow) with library ID `/hbx12/markflow`. Check generated advice against the declarations for your installed version. The source reference covers 0.2.0. The remote index may lag.

[Contributor checks](.github/workflows/checks.yml) skip private repositories. The workflow checks pull requests, pushes to main and manual runs. The [maintainer checklist](docs/maintainers.md) covers separate release decisions.

## Community and license

[First contribution](CONTRIBUTING.md#work-on-a-branch) · [Contributors](CONTRIBUTORS.md) · [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md)

A useful first report can be as small as two chunks that render differently from the complete message. Share the expected text, the observed output and your renderer in a [bug report](https://github.com/hbx12/Markflow/issues/new/choose). Use synthetic content and report security concerns privately.

Start with the [contribution guide and DCO](CONTRIBUTING.md), [code of conduct](CODE_OF_CONDUCT.md) and [private reporting guidance](SECURITY.md).

Commercial use is free under [Apache-2.0](LICENSE). See [NOTICE](NOTICE) and [third-party credits](ATTRIBUTION.md).

---

<p align="center">Created by<br><strong dir="ltr">HABEB BADER | حبيب بدر</strong></p>
