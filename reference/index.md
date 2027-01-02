# Markflow developer reference

Markflow · npm 0.2.0 · source 0.3.0 · TypeScript and runnable examples

Generated from the bilingual site catalog. Check that answers from Context7 library /hbx12/markflow match the installed version. For the React starter visit https://hbx12.github.io/Markflow/#docs/start.

## Questions to check before writing code

- Which install path applies? [React](start.md) needs matching Core. [Vanilla](vanilla.md) uses Core and Data. [Vue and Svelte](hosts.md) can use host text bindings. See also [formatted DOM](dom.md) and [reader fixtures](readers.md).

- Does the transport send cumulative text? Use a snapshot. Append deltas only. Verify `gap 1` then `finished Gate B4` in [Streaming](stream.md).

- Who controls presentation? [Host CSS](styles.md) and [React callbacks](react.md) control output. Check [copy](copy.md), [Shiki](highlight.md) and the [step player](diagram.md) separately.

- Who can act? Only the [host](actions.md). Check [validated extensions](extensions.md) and [display-only history](messages.md) before connecting untrusted input.

- Is the denominator zero? Check [Data](data.md) status before reading a decimal. Expect 75.00 for 300 divided by 4.

## Source imports

[0.2.0 setup and feature map](preview.md). Match the Core peer exactly. [Optional icons](icons.md) require 0.3.0 source.

- `@markflowjs/core` · [Core API](core.md) · `applyInput`, `assistantSnapshot`, `createDocument`, `parseDocument` · Types `Block`, `Dialect`, `Document`, `Input`, `Revision`, `Span`
- `@markflowjs/core/adapters` · [Display adapters and replay](readers.md) · `assistantParts`, `openText`, `runView`, `textCard`, `textSurface` · Types `DisplayMessage`, `DisplayPart`, `RunView`
- `@markflowjs/core/commonmark` · [Core API](core.md) · `applyInput`, `createDocument`, `parseDocument`
- `@markflowjs/core/dom` · [Formatted DOM without React](dom.md) · `mountMarkdown`
- `@markflowjs/core/inspector` · [Inspector](inspector.md) · `createInspector` · Types `InspectorEvent`
- `@markflowjs/core/semantic` · [Icons & diagrams](diagram.md) · `iconParts`, `readDiagram` · Types `Diagram`, `DiagramStep`, `SemanticIcon`, `StepDiagram`
- `@markflowjs/data` · [Data API](data.md) · `createDataset`, `projectRows`, `ratioOfSums`, `sortRows` · Types `Column`, `Dataset`, `Ratio`, `Row`
- `@markflowjs/data/charts` · [Data API](data.md) · `chartOptions`, `chartRegistry`, `projectChart` · Types `ChartKind`
- `@markflowjs/data/layouts` · [Data API](data.md) · `layoutMarks`, `layoutRegistry` · Types `Mark`
- `@markflowjs/data/math` · [Data API](data.md) · `calculate` · Types `Calculation`, `MathEngine`
- `@markflowjs/data/plots` · [Data API](data.md) · `plotRegistry`, `plotSpec`
- `@markflowjs/data/polynomial` · [Data API](data.md) · `polynomial`, `sampleReal` · Types `RealModel`
- `@markflowjs/data/tables` · [Data API](data.md) · `anchoredTop`, `editCell`, `exportCSV`, `filterRows`, `importRows`, `measureRows`, `pageSource`, `pivot`, `rowWindow`, `selectRows`, `tablePage`
- `@markflowjs/react` · [React API](react.md) · `Markflow` · Types `CopyKind`, `CopyOptions`, `MarkflowProps`, `StepControl`, `StepOptions`
- `@markflowjs/react/basic` · [React API](react.md) · `Markflow` · Types `BasicProps`
- `@markflowjs/react/extensions` · [Extension registry](extensions.md) · `createExtensions`, `iconAliases` · Types `ExtensionContext`, `Extensions`
- `@markflowjs/react/highlight` · [Code colors](highlight.md) · `createHighlight`
- `@markflowjs/react/icons` · [Icon library](icons.md) · `createIconRenderer` and 1456 named glyphs · Types `IconGlyph`
- `@markflowjs/react/math` · [Icons & diagrams](diagram.md) · `FormulaEditor`, `MathView`
- `@markflowjs/react/mermaid` · [Icons & diagrams](diagram.md) · `MermaidView`
- `@markflowjs/react/message` · [Sources & history](messages.md) · `ArchivedMessage`, `MessageView`, `snapshotMessage` · Types `Channels`, `Message`, `MessageSnapshot`, `Source`, `ToolResult`
- `@markflowjs/react/technical` · [Markdown & RTL](formats.md) · `academic`, `bibliography`, `sectionIndex`, `technical`
- `@markflowjs/react/theme.css` · [Optional stylesheet](styles.md) · `--markflow-accent`, `--markflow-border`, `--markflow-code`, `--markflow-code-panel`, `--markflow-focus`, `--markflow-font`, `--markflow-mono`, `--markflow-panel`, `--markflow-radius`, `--markflow-text`

## Start here

- [Overview](overview.md)
- [Getting started with React](start.md)
- [Build a mini chat](chat.md)
- [Vanilla JavaScript & TypeScript](vanilla.md)
- [Vue and Svelte examples](hosts.md)
- [Formatted DOM without React](dom.md)
- [Using Markflow 0.2.0](preview.md)
- [Streaming](stream.md)
- [AI SDK](sdk.md)
- [Display adapters and replay](readers.md)

## Rendering

- [Markdown & RTL](formats.md)
- [Copy controls](copy.md)
- [Code colors](highlight.md)
- [Renderer & Headless](styles.md)
- [Icon library](icons.md)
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
