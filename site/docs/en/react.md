# React API

Import `Markflow` from `@markflowjs/react`. It takes a required Document and returns a React element. Use React 19 with the matching Core peer. A raw Markdown string must go through [parseDocument](#docs/core/parse) first.

## Props and defaults {#props}

Headless keeps React, semantic rendering and selection handling. It also omits the code header. Set `steps={false}` for static D2 instructions. [Choose labels and icons](#docs/diagram/steps) independently of copy labels. Basic only exposes document, headless, renderBlock and renderText in 0.1.1. Version 0.2.0 also accepts [cancelView](#docs/stream/reading).

- **headless** defaults to false. Set it to true to remove the wrapper and built-in copy controls. **copy** defaults to off. See [copy options](#docs/copy).

- **renderBlock** receives a top-level Block and a zero-argument function returning its standard view. Return a React node or null to hide it. **renderText** receives decoded text, its raw slice and the default view. It skips links, code and groups with raw HTML.

- **renderIcon** receives a SemanticIcon. **renderDiagram** receives a validated diagram and optional current step. Omit them for built-in graphics or pass null for text. These callbacks are trusted host code. Keep them pure and handle errors in your app.

## Minimal renderer {#basic}

Pair `@markflowjs/react/basic` with `@markflowjs/core/commonmark`. Save **basic.mjs** and run `node basic.mjs`. The resulting paragraph keeps both pairs of tildes. The basic renderer has no semantic graphics, copy controls or selection restoration.

{{sample:basic.mjs}}

## Main declarations {#types}

{{types:react}}

## Basic declarations {#basic-types}

{{types:react/basic}}

## Stylesheet {#theme}

The `@markflowjs/react/theme.css` entry is a stylesheet imported by the host. It adds no JS exports. Omit it for server-only output. See [styling](#docs/styles).
