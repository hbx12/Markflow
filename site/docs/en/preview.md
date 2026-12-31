# Using Markflow 0.2.0

Until all three 0.2.0 packages are available on npm, use [React 0.1.1](#docs/start) or [Vanilla](#docs/vanilla), or try the source archives below. Experiments use the version built into this site.

## Install from npm once all three packages are available {#registry}

In an existing React app install matching versions together. Verify a single shared Core with npm ls @markflowjs/core.

{{run:npm install --save-exact @markflowjs/core@0.2.0 @markflowjs/data@0.2.0 @markflowjs/react@0.2.0}}

[Formatted DOM and Web Components](#docs/dom) · [Display adapters and replay](#docs/readers) · [Local add-on](#docs/extensions/addon)

## Install outside the checkout {#pack}

Use the 0.2.0 checkout of hbx12/Markflow. With Node 24 and npm 11, save this as **preview.sh** outside the repository and run it with sh from the checkout root. It packs the three source directories into a fresh temporary app. Change into the printed directory. Check that npm lists a single shared Core 0.2.0. React and React DOM 18.3.1 also work as a pair for the tested hydration example.

{{sample:preview.sh}}

Keep your production lockfile separate. To roll back, restore the original app code, manifest and lockfile together and run npm ci. Never mix the 0.2.0 renderer with Core 0.1.1.

## Choose a family {#families}

- [Text and tabs](#experiments/markdown) → [technical and academic options](#docs/formats). Opt into each handler separately.
- [Pause and select](#experiments/stream) · [Cancel](#play) → [reading mode](#docs/stream/reading). Compare the received source with [the same chunks](#compare). Cancellation does not authorize replay.
- [Custom views](#experiments/styles) → [tokens](#docs/styles). [Registry](#experiments/registry) → [aliases, composition and revocation](#docs/extensions/scope).
- [Steps](#experiments/diagram) → [built-in controls](#docs/diagram/steps). [Code](#experiments/code) → [optional Shiki](#docs/highlight).
- [Approvals](#experiments/action) → [host actions](#docs/actions). [History](#experiments/history) → [stored messages](#docs/messages). [Gaps](#experiments/inspect) → [inspector](#docs/inspector). [Untrusted input](#experiments/safety) → [limits](#docs/safety).

## Tables and plots {#report}

Save **report.mjs** and run `node report.mjs`. Expect 75.00, rows A and B, bars 100 and 200, scatter3d and two disconnected segments. These projections work without a chart engine. [Explore reports](#experiments/report) or [copy a Markdown table](#experiments/table).

{{sample:report.mjs}}

For [structured charts](#docs/data/structured) install echarts@6.0.0. For [scientific plots](#docs/data/plots) choose plotly.js-dist-min@3.3.1 with WebGL for 3D, or d3@7.9.0 and d3-hexbin@0.2.2 for SVG layouts. Load only the chosen engine in the browser after selection. Keep the source rows on invalid input or engine failure.

## Calculation and SVG {#analysis}

Optional. Install these engines in the same app, then run `node analysis.mjs`. Expect [[2],[1]] for the solution, three packing marks and true for SVG path output. The last check detects a rendered path only. Review [input limits](#docs/data/calculation) before substituting data.

{{sample:analysis.sh}}

{{sample:analysis.mjs}}

## Math on demand {#math}

In the temporary app run both engine installs in this command for the combined example. Vite must resolve all imports at build time. At runtime the buttons fetch each renderer separately. Remove the corresponding loader and panel to omit an engine entirely.

{{sample:engines.sh}}

Save **Preview.jsx** beside index.html. Run `npx vite` and open the printed address. Expect a tip and two source blocks. Click Fraction for filtered MathML, then Flow for a graph. Block a loader and reload to check that the original text remains. [Edit a formula](#experiments/math). For [calculation](#docs/data/calculation) the host separately supplies mathjs@15.1.1.

{{sample:Preview.jsx}}

## Mermaid on demand {#mermaid}

[Try flowcharts](#experiments/mermaid). In Preview.jsx change stroke and arrow together. The application owns the palette and renderer ID. Use unique IDs for concurrent diagrams. Never take engine options from Markdown. The [adapter](#docs/diagram/engines) filters supported edges and SVG. Omit the panel and show the source to disable Mermaid.
