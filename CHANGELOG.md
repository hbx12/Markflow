# Changelog

## Unreleased

Draft notes for the proposed first release, **0.1.0**. The current checkout uses private 0.0.0 packages. No registry release or release date is implied.

### Available in the checkout

- [Core](reference/core.md) parses Markdown and GFM, preserves source and handles ordered stream events, snapshots, cancellation and generation changes. A CommonMark entry and optional inspector are available separately.
- [React](reference/react.md) renders mixed-direction replies, tables, icons and step diagrams. Hosts can opt into copy controls, language headers and Shiki highlighting during streaming, or supply their own rendering.
- [Data](reference/data.md) validates typed rows and provides sorting, projection and ratios with explicit zero-denominator handling.
- [Host integrations](reference/actions.md) separate interactive requests from authorization. Saved messages support read-only display with trusted sources and tool results.
- English and Arabic guides cover local archives, standalone consumers, a playground and interactive experiments. Package names use the `@markflowjs` scope.

### Boundaries

Core reparses the accumulated source on accepted updates. Vue and Svelte examples use host-rendered text. The website supplies the math and Mermaid adapters. See [compatibility](reference/compatibility.md) and the [roadmap](ROADMAP.md) for remaining validation.
