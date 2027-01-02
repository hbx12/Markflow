# Overview

Markflow · npm 0.2.0 · source 0.3.0 · TypeScript and runnable examples · [Reference](index.md)

Markflow turns Markdown into a document you can inspect, update and render. Start with one complete reply, then replace the string with events as they arrive.

Add it to an existing React app:

**Terminal**

~~~~sh
npm install @markflowjs/core @markflowjs/react
~~~~

[Install 0.2.0 and explore the examples](preview.md) · [Upgrade and rollback](preview.md#upgrade-and-rollback)

[Formatted DOM and Web Components](dom.md) · [Display adapters and replay](readers.md) · [Local add-on](extensions.md#local-add-on)

## Choose a path

Version `0.2.0` is available on npm. Choose one setup below. Use [the editor](https://hbx12.github.io/Markflow/#play) for free-form input or [experiments](https://hbx12.github.io/Markflow/#experiments) for guided controls.

- [Start with React](start.md) for the optional UI.

- [Use JavaScript or TypeScript](vanilla.md) without React, or try [Vue and Svelte](hosts.md) with your own renderer.

- [Build a mini chat](chat.md) with cancellation, recovery and history.

- [Connect AI SDK](sdk.md) using decoded messages.

- [Migrate a renderer](migrate.md) behind a reversible switch.

## Pick the smallest surface

[Core](core.md) owns the original text, revisions and immutable blocks. [React](react.md) renders them. A host can keep its existing message shell, buttons and network transport. [Data](data.md) independently handles typed rows and exact ratios.

For plain CommonMark, pair [commonmark and basic](react.md#minimal-renderer). Add [copy controls](copy.md), [code colors](highlight.md) or [custom components](extensions.md) only where you need them.

## What you can rely on

These guides cover the **0.2.0** npm packages. They include the installed TypeScript declarations and examples you can run without a provider account. Check [compatibility](compatibility.md) before integrating and [security](safety.md) before displaying model output.

## Work with a coding assistant

Copy Markdown includes file names, commands and expanded declarations. Pair [your setup](start.md) or [Vanilla](vanilla.md) with a feature guide. Ask for imports, file changes, a synthetic test and the expected result for this exact snapshot. For example, ask the assistant to recover a missed event with a snapshot and verify the result in [Streaming](stream.md).

Use Context7 library ID `/hbx12/markflow`. For offline use, open `reference/index.md` in the checkout. Verify the repository and version before trusting any external lookup. Never send private code or live conversations to a documentation service.
