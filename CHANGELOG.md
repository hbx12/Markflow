# Changelog

## 0.3.0 (unreleased)

- React adds [named icon imports](reference/icons.md) for prose and diagram nodes. Only the gallery loads the whole collection. Built-in graphics and text fallbacks stay unchanged.
- Match React's Core peer exactly at 0.3.0. Core and Data are coordinated version bumps with refreshed installation instructions.

## 0.2.0

[GitHub release](https://github.com/hbx12/Markflow/releases/tag/v0.2.0) · [Upgrade and rollback](reference/preview.md#upgrade-and-rollback)

- [Installation and source archives](reference/preview.md). React accepts React 18.3.1 or newer 18.x and React 19 with exactly Core 0.2.0. Reading after cancel is opt-in. Literal fallback remains the default.
- Optional Core DOM mounts for formatted Markdown and reader projections for five restricted local message paths. Host frameworks and SDKs remain outside Core.
- Optional technical and academic renderers, scoped capabilities and aliases, host-loaded math and Mermaid views. If you implement the TypeScript `Extensions` interface yourself, add `scope` and `capabilities` or use `createExtensions()`.
- Data adds table queries, measured rows, projections, chart specifications and bounded calculations. Applications supply drawing engines, access control and persistence. See [verified limits](docs/candidate.md).

## 0.1.1

- Core can reuse stable Markdown prefixes during append. Long paragraphs and reference-dependent documents may still require full parsing.
- React preserves CRLF and CR separators during highlighting, including open fences and exact code copies.
- Data ships in lockstep with no API changes. Pair React 0.1.1 with Core exactly 0.1.1.

## 0.1.0

**Published on npm.** Build streaming Markdown replies with framework-independent Core, optional React rendering and standalone Data utilities. Try the [React](reference/start.md) or [Vanilla](reference/vanilla.md) starter.

### Packaging

- Core, Data and React are available under `@markflowjs`. React requires Core exactly 0.1.0 and React 19. Shiki remains an optional peer.
- The three npm SHA-512 integrity values match the reviewed archives. A clean registry install shared one Core instance and passed parsing, React server rendering and Data export checks. See the [verification record](docs/first-release.md).

### Highlights

- [Core](reference/core.md) parses Markdown and GFM, preserves source and handles ordered stream events, snapshots, cancellation and generation changes. A CommonMark entry and optional inspector are available separately.
- [React](reference/react.md) renders mixed-direction replies, tables, icons and step diagrams. Hosts can opt into copy controls, language headers and Shiki highlighting during streaming, or supply their own rendering.
- [Data](reference/data.md) validates typed rows and provides sorting, projection and ratios with explicit zero-denominator handling.
- [Host integrations](reference/actions.md) separate interactive requests from authorization. Saved messages support read-only display with trusted sources and tool results.
- English and Arabic guides cover npm installation, standalone consumers, a playground and interactive experiments. Package names use the `@markflowjs` scope.

### Boundaries

Core reparses the accumulated source on accepted updates. Vue and Svelte examples use host-rendered text. The website supplies the math and Mermaid adapters. See [compatibility](reference/compatibility.md) and the [roadmap](ROADMAP.md) for remaining validation.
