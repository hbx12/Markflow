# Compatibility

Markflow 0.2.0-rc.0 · Unpublished source · npm starters use 0.1.0 · [Reference](index.md)

Install Markflow 0.1.0 from npm and use the bundled TypeScript declarations.

[Try the standalone app](preview.md) · unpublished 0.2.0-rc.0 archives only.

## Tested scope

The starter targets Node 24, npm 11, React and React DOM 19.3.1, Vite 8.4.6 and Chromium on Linux. Packages use ESM. React SSR can render static markup without CSS. Browser clipboard, selection and coloring require a client. Browser checks and accessibility trees cannot establish spoken output.

Core is independent of React. Basic local HTML, Vue, Svelte and Web Component experiments do not establish feature parity or maintained renderer packages.

Candidate hydration passed with React 18.3.1 and 19.3.1 in Chromium and 19.3.1 in Linux WebKit for a tabbed document with TeX. This does not establish Safari support. The npm 0.1.0 renderer requires React 19.

## Optional integrations

- [AI SDK](sdk.md) starts with text on npm. [Candidate readers](readers.md) add local replay fixtures for AI SDK, json-render, A2UI, OpenUI and AG-UI. [Core DOM](dom.md) renders a Markdown subset in browser containers. No complete protocol or framework parity.

- GFM tables are built in. The candidate adds optional renderers for restricted KaTeX and filtered Mermaid flowcharts. Engines remain host dependencies. Installing Markflow does not activate those extras. Keep a text fallback for disabled or failed loaders.

## Open checks

Spoken VoiceOver verification and independent developer adoption remain unverified. The fixtures establish no performance ranking or general cross-browser guarantee.
