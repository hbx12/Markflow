# Overview

Markflow turns Markdown into a document you can inspect, update and render. Start with one complete reply, then replace the string with events as they arrive.

Add it to an existing React app:

{{run:npm install @markflowjs/core @markflowjs/react}}

[Install 0.2.0 and explore the examples](#docs/preview) · [Upgrade and rollback](#docs/preview/upgrade)

[Formatted DOM and Web Components](#docs/dom) · [Display adapters and replay](#docs/readers) · [Local add-on](#docs/extensions/addon)

## Choose a path {#paths}

Version `0.2.0` is available on npm. Choose one setup below. Use [the editor](#play) for free-form input or [experiments](#experiments) for guided controls.

- [Start with React](#docs/start) for the optional UI.

- [Use JavaScript or TypeScript](#docs/vanilla) without React, or try [Vue and Svelte](#docs/hosts) with your own renderer.

- [Build a mini chat](#docs/chat) with cancellation, recovery and history.

- [Connect AI SDK](#docs/sdk) using decoded messages.

- [Migrate a renderer](#docs/migrate) behind a reversible switch.

## Pick the smallest surface {#packages}

[Core](#docs/core) owns the original text, revisions and immutable blocks. [React](#docs/react) renders them. A host can keep its existing message shell, buttons and network transport. [Data](#docs/data) independently handles typed rows and exact ratios.

For plain CommonMark, pair [commonmark and basic](#docs/react/basic). Add [copy controls](#docs/copy), [code colors](#docs/highlight) or [custom components](#docs/extensions) only where you need them.

## What you can rely on {#status}

These guides cover the **0.2.0** npm packages. They include the installed TypeScript declarations and examples you can run without a provider account. Check [compatibility](#docs/compatibility) before integrating and [security](#docs/safety) before displaying model output.

## Work with a coding assistant {#agents}

Copy Markdown includes file names, commands and expanded declarations. Pair [your setup](#docs/start) or [Vanilla](#docs/vanilla) with a feature guide. Ask for imports, file changes, a synthetic test and the expected result for this exact snapshot. For example, ask the assistant to recover a missed event with a snapshot and verify the result in [Streaming](#docs/stream).

Use Context7 library ID `/hbx12/markflow`. For offline use, open `reference/index.md` in the checkout. Verify the repository and version before trusting any external lookup. Never send private code or live conversations to a documentation service.
