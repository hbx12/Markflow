# Markflow developer reference

Markflow 0.0.0 · Local development snapshot · Unpublished

Generated from the bilingual site catalog. Use this English reference with the matching checkout. Start the local site with `cd site && npm ci && npm run dev` in a trusted checkout. Site fragments open relative to the URL printed by Vite.

## Questions to check before writing code

- Which install path applies? [React](start.md) needs matching Core. [Vanilla](vanilla.md) uses Core and Data. [Vue and Svelte](hosts.md) supply their own text bindings.

- Does the transport send cumulative text? Use a snapshot. Append deltas only. Verify `gap 1` then `finished Gate B4` in [Streaming](stream.md).

- Who controls presentation? [Host CSS](styles.md) and [React callbacks](react.md) control output. Check [copy](copy.md), [Shiki](highlight.md) and the [step player](diagram.md) separately.

- Who can act? Only the [host](actions.md). Check [validated extensions](extensions.md) and [display-only history](messages.md) before connecting untrusted input.

- Is the denominator zero? Check [Data](data.md) status before reading a decimal. Expect 75.00 for 300 divided by 4.

## Public imports

- `@markflow/core` · [Core API](core.md) · `applyInput`, `createDocument`, `parseDocument` · Types `Block`, `Dialect`, `Document`, `Input`, `Revision`, `Span`
- `@markflow/core/commonmark` · [Core API](core.md) · `applyInput`, `createDocument`, `parseDocument`
- `@markflow/core/inspector` · [Inspector](inspector.md) · `createInspector` · Types `InspectorEvent`
- `@markflow/core/semantic` · [Icons & diagrams](diagram.md) · `iconParts`, `readDiagram` · Types `Diagram`, `DiagramStep`, `SemanticIcon`, `StepDiagram`
- `@markflow/data` · [Data API](data.md) · `createDataset`, `projectRows`, `ratioOfSums`, `sortRows` · Types `Column`, `Dataset`, `Ratio`, `Row`
- `@markflow/react` · [React API](react.md) · `Markflow` · Types `CopyKind`, `CopyOptions`, `MarkflowProps`, `StepControl`, `StepOptions`
- `@markflow/react/basic` · [React API](react.md) · `Markflow` · Types `BasicProps`
- `@markflow/react/extensions` · [Extension registry](extensions.md) · `createExtensions` · Types `Extensions`
- `@markflow/react/highlight` · [Code colors](highlight.md) · `createHighlight`
- `@markflow/react/message` · [Sources & history](messages.md) · `ArchivedMessage`, `MessageView`, `snapshotMessage` · Types `Channels`, `Message`, `MessageSnapshot`, `Source`, `ToolResult`
- `@markflow/react/theme.css` · [Optional stylesheet](styles.md) · `--markflow-accent`, `--markflow-border`, `--markflow-code`, `--markflow-code-panel`, `--markflow-focus`, `--markflow-font`, `--markflow-mono`, `--markflow-panel`, `--markflow-radius`, `--markflow-text`

## Start here

- [Overview](overview.md)
- [Getting started with React](start.md)
- [Build a mini chat](chat.md)
- [Vanilla JavaScript & TypeScript](vanilla.md)
- [Vue and Svelte examples](hosts.md)
- [Streaming](stream.md)
- [AI SDK](sdk.md)

## Rendering

- [Markdown & RTL](formats.md)
- [Copy controls](copy.md)
- [Code colors](highlight.md)
- [Renderer & Headless](styles.md)
- [Icons & diagrams](diagram.md)

## Host integration

- [Extension registry](extensions.md)
- [Sources & history](messages.md)
- [Host actions](actions.md)
- [Migration](migrate.md)

## API reference

- [Core API](core.md)
- [React API](react.md)
- [Data API](data.md)
- [Inspector](inspector.md)

## Resources

- [Security](safety.md)
- [Compatibility](compatibility.md)
- [Troubleshooting](faq.md)
- [Contributing & license](contribute.md)
