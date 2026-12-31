# Optional modules · 0.2.0

Source validation for 0.2.0. [Install and run a standalone app](../reference/preview.md) or run the full archive checks below. The [registry starters](../reference/start.md) use 0.2.0. For the archive checks use Node 24.22.3 and npm 11.19.1, follow [test setup](../CONTRIBUTING.md), then run from the checkout:

```sh
python scripts/check.py --artifacts ../candidate-packs
```

In an adjacent empty consumer directory, run:

```sh
npm install ../candidate-packs/*.tgz react@19.3.1 react-dom@19.3.1
```

Keep all three versions together. Restore the previous source, manifest and lock together and run npm ci to [roll back](../reference/preview.md#upgrade-and-rollback). During review, reinstalling all three 0.1.0 archives together resolved one Core and rendered Arabic strong text via React SSR. No changes to persisted messages are required by the new opt-in modules.

## Acceptance matrix

| Area | Candidate evidence | Limits and next acceptance check |
| --- | --- | --- |
| CommonMark, GFM, RTL | Core and React suites, live copied tables and mixed CRLF code, stable selection on close | No claim of full spec coverage. Repeated GFM backlinks are opt-in. Academic is a single-node text transform for marks, superscripts and host-resolved citations. Bibliographies use host entries only. No cross-node parsing. |
| [Technical](../reference/formats.md) | Optional note landmarks, repeated footnote links, keyboard Markdown panels, collapsible sections, fixed-width multiline grid fences and host-approved standalone HTTPS images. Toggle Technical in the Markdown experiment. | No automatic image requests in default renderer. Wiki links target host DOM IDs. Audio and video use approved IDs only. MDX is not executed. |
| [Math and flowcharts](../reference/diagram.md) | Browser checks for fractions, invalid TeX, blocked directives, theme changes and stale diagrams. Site injects KaTeX and Mermaid into package components. | Filtered MathML output only. Optional mathjs adapter for bounded derivatives, unit conversion, square matrix products, solves, determinants, inverse checks, fractions and sample/population deviation. Polynomial definite integrals use coefficients. No arbitrary MathML input, general CAS or unrestricted graph language. |
| [Data](../reference/data.md) | 10,000-row virtual table, filtering, grouping, paging, CSV and selected JSON export, immutable local approval and rollback. Coefficient editing, polynomial derivative and sampling with domain checks. | Variable heights supplied by the host. Filtering, sorting and export operate on loaded rows. Host owns page retrieval and persistence. No expression evaluation. |
| Charts | 136 distinct example projections across ECharts, Plotly and D3. See the fixture matrix below. | 3D requires WebGL. No arbitrary chart options, universal dataset support or Vega-Lite adapter. |
| [Registry](../reference/extensions.md) | Immutable capability descriptions, alert and tab slots, trusted alias groups with Arabic labels, collision rejection, scoped permissions and aliases, revocation and read-only history, host callbacks and headless rendering | No dynamic imports from content. Keep tools and actions on trusted channels. |
| [Display adapters](../reference/readers.md) | Cumulative AI SDK resume and display-only archive, SpecStream patches, A2UI deletion, literal OpenUI and one AG-UI run with a stale connection and repeated finish | Host owns transport checkpoints, error handling, authorization and persistence. Local reader fixtures only. No provider calls, generalized UI language or automatic tools. |
| Frameworks | React 19.3.1 browser and SSR, 18.3.1 SSR and production Chromium client. Both hydrate a tabbed document and progressively render TeX. [Formatted DOM](../reference/dom.md) in Vanilla, Web Components, Vue and Svelte without React | Hydration verified for 18.3.1 and 19.3.1 in Chromium and 19.3.1 in Linux WebKit only. No Safari or full browser parity claim. Vue and Svelte are host examples only. |
| Discovery | Local reference regeneration and bilingual examples | No remote refresh. After owner-authorized release and reindexing, verify the exact version and examples in both languages. |

For chart mapping, see [chartOptions](../packages/data/charts.js). The two bar orientations swap category and value axes. Step and area specialize line. Donut specializes pie. Radial uses a polar bar. Scatter uses a categorical axis. Funnel, pie and treemap require nonnegative values with a positive total. The host retains the original table for every result. No model-supplied renderer options are forwarded.

For manual acceptance, use VoiceOver in Safari on a Mac with keyboard navigation enabled. Read a mixed-language paragraph while a second paragraph streams, navigate to a copy button and link, then advance diagram steps with reduced motion. Record OS, browser, spoken labels, repeated text and focus changes. Ask an independent developer to reproduce installation and rollback from a fresh directory. These checks remain open.

## Format and host boundaries

- Technical formatting is opt-in. Tab and details bodies parse with Basic once. Even a nested closed media fence stays code. Source fidelity, missing terminators, CRLF splits, escaped delimiters, dollar prices and link labels have targeted tests in [optional.test.js](../packages/react/test/optional.test.js). The default renderer does not load remote assets. Audio/video acceptance here checks generated elements, not playback or captions.
- Academic text recognizes citation keys, highlights, superscripts and approved wiki labels in individual text nodes. Enable Academic in Markdown and paste `[[Notes]] [@demo]`. The host supplies the list and unique IDs. This does not implement Pandoc, MyST or Markdown Extra as dialects. Host-ordered finished documents can share section numbering. Hosts choose citation labels independently of bibliography entries. Technical supports plain definition pairs and line-level diff markup. No filesystem loading, style engine, side-by-side diff, merged grid cells, responsive media sources or trusted MDX build pipeline.
- [Table API](../reference/data.md) indexes host-provided heights and preserves selected IDs across page boundaries. In Reports, ResizeObserver measures mounted rows. The resize test enlarges a preceding row and checks that the anchor stays within one pixel. Offscreen heights are estimated until mounted. Rebuild cost remains linear. Keyboard checks include Home, End and Page Down on Arabic mobile. Pivot cells count observations and sum integers exactly. JSON input uses the host schema. CSV export is for spreadsheets, not a round-trip import format.
- [Local load simulation](../packages/data/test/modules.test.js) allocates ten rows for two five-row reads out of a logical ten million. Superseded success and delayed failure cannot replace a newer page. No remote server, full-dataset throughput, cross-page database transactions or concurrent write resolution was tested.
- [Scoped extensions](../reference/extensions.md) carry host locale and direction. Revoke before changing permissions. Previously captured request handlers then stop forwarding. Re-render with new props to update mounted controls. The host must still check permissions and cancel ongoing work.

### Cancellation and math

- Set `cancelView="markdown"` on the full or basic React entry. The default literal fallback and Core events are unchanged. Reading mode renders standard Markdown from the cancelled tree, including open code, without activating extensions or host render callbacks. The full renderer attempts selection restoration across cancellation. Copy the received prefix from document.source. The Playground enables this option and lets readers switch back after stopping.
- The controlled FormulaEditor exposes the host draft and a filtered MathML preview. The experiment copies TeX and falls back on blocked input or failed module loads. MathML waits for hydration. No arbitrary evaluation, no WYSIWYG or general symbolic simplifier.
- Real plots split sampled segments at known exclusions, including off-grid singularities. The difference quotient retains its missing point. Root-square uses absolute value and sine requires an angle unit. Calculator diagnostics distinguish zero determinant and incompatible square dimensions. A parameter slider updates only the exploration, leaving the original TeX unchanged. No automatic discovery of discontinuities.

## Structured chart coverage

Count one key per implemented example projection, including variants. This is fixture coverage, not 136 independent rendering engines or exhaustive validation of every dataset. In **Reports** use the amount selector for 11 single-field views, then open the three independent editors:

- [53 structured ECharts options](../site/chartSamples.js) accept up to 500 object rows with unique IDs. ECharts 6 SVG SSR checks inspect the series and visible marks. Maps use synthetic regions, prelocated points and one-degree cluster bins.
- [53 Plotly specifications](../site/plotSamples.js) accept up to 256 numeric tuples. [PlotLab](../site/PlotLab.jsx) loads Plotly 3.3.1 on demand (about 1.38 MB gzip including the panel in this site build). Do not assume SSR support. The Chromium check inspects marks and samples colored pixels for WebGL traces.
- [19 D3 layouts](../site/layoutExamples.js) accept up to 128 tuples. The host supplies D3 7.9.0 and d3-hexbin 0.2.2. Inspect the generated paths and labels without a DOM. The browser check measures SVG paths.

[Projection tests](../site/check_charts.mjs) reject invalid data and check representative values including mesh indexes, cohort retention, reversals, tree totals and geographic bin counts. These tests do not certify statistical or financial accuracy for production use.

| Family | Covered / target | Implemented keys | Scope |
| --- | --- | --- | --- |
| Category | 14 / 14 | column, bar, grouped, stacked, percent, diverging, cleveland, slope, bump, radial, lollipop, dumbbell, range, bullet | Bullet uses one target and maximum. |
| Trends | 16 / 16 | line, multiLine, step, area, stackedArea, normalizedArea, sparkline, control, run, streamgraph, horizon, seasonal, calendar, spiral, fan, band | Seasonal needs complete periods. Fan uses five ordered quantiles. |
| Distributions | 17 / 17 | histogram, kde, box, ecdf, qq, pp, agreement, survival, violin, swarm, strip, ridge, raincloud, stemLeaf, rug, forest, errors | Supply forest intervals. Stem-and-leaf accepts integers 0–999. |
| Relationships | 14 / 14 | scatter, bubble, parallel, radar, polar, heatmap, bubbleMatrix, hexbin, density, splom, correlation, ternary, marginal, contour | Correlation and scatter matrix take three features. |
| Composition | 15 / 15 | pie, donut, treemap, sunburst, tree, radialTree, pyramid, waffle, icicle, packing, mosaic, marimekko, dendrogram, upset, venn | Two sets for Venn, three for UpSet. Supply dendrogram structure. |
| Networks | 12 / 12 | sankey, dag, adjacency, circular, alluvial, chord, force, arc, bipartite, parallelSets, bundle, hive | Three stages for alluvial and parallel sets. |
| Geography | 11 / 11 | geoSymbols, route, choropleth, dotDensity, geoHeat, flow, isoline, cartogram, tileMap, clusters, geoHex | Equirectangular bins, rectangular cartogram and caller-defined tiles. |
| Operations | 13 / 13 | funnel, pareto, gauge, progress, waterfall, gantt, timeline, swimlane, cohort, event, latency, flame, interval | Provide timings and cohort summaries. |
| Finance | 9 / 9 | candlestick, volume, depth, drawdown, bollinger, yieldCurve, ohlc, renko, pointFigure | Fixed box, close prices anchored at first observation. Two-box Renko and three-box point-and-figure reversal. |
| Scientific | 15 / 15 | waveform, phase, surface, points3d, line3d, mesh, iso, volume3d, quiver, cone, streamtube, streamlines, spectrogram, slice, complex | Supply spectral power and sampled fields. Mesh takes triangle triples. |

Control limits, quartiles, ranks, hierarchy indexes and histogram counts are supplied by the caller. Phase plots connect paired states in input order and do not solve differential equations. Waveforms require ordered sample times. The graph and map fixtures demonstrate constrained rendering only. Open the [Data guide](../reference/data.md) for statistical definitions.

## Reproduce the measurements

Measured from the candidate archives with all three chart editors implemented. The script first checks esbuild input graphs for heavy engine imports in Core, React, React Basic, Data, plots and layouts.

Copy [compare-candidate.mjs](../scripts/compare-candidate.mjs) beside the consumer manifest and run:

```sh
npm install streamdown@2.8.4 react-markdown@10.1.0 markdown-it@14.1.1 streaming-markdown@0.2.15 esbuild@0.25.12
node --expose-gc compare-candidate.mjs
```

For the separate React 18 check, copy [check-charts.mjs](../scripts/check-charts.mjs) into another empty sibling directory:

```sh
npm install ../candidate-packs/*.tgz react@18.3.1 react-dom@18.3.1 echarts@6.0.0
node check-charts.mjs
```

Linux Node 24.22.3, one warmup and three measured runs, medians. Identical Arabic and English Markdown in synchronous 9 or 72 UTF-16 unit chunks. React renders static markup for each prefix. Markflow consumes deltas and finishes on the last update. Other React views receive cumulative text with default settings, no additional plugins. Markdown-it returns HTML directly. Streaming-markdown emits tokens to a text sink without formatting. Those last two rows measure different work. Output checks cover two words only. Do not interpret these figures as browser latency or feature parity.

| Task | 9 / 72 units, ms | Heap change, bytes (9 / 72) | Raw / gzip JS bytes |
| --- | ---: | ---: | ---: |
| Markflow Core + React | 41.0 / 9.4 | 6204592 / 6424456 | 106338 / 32996 |
| Streamdown | 206.6 / 34.5 | 24391712 / 30211936 | 655294 / 202315 |
| react-markdown | 40.9 / 9.1 | 6803160 / 6821888 | 120620 / 37243 |
| markdown-it | 2.3 / 0.7 | 1975920 / 312232 | 147549 / 52501 |
| streaming-markdown | 0.1 / 0.1 | 45104 / 39792 | 15084 / 4405 |

Heap change is sampled immediately after processing relative to forced GC before each run. It includes temporary allocations and varies with GC. It is neither peak nor retained memory. Bundle sizes export root entries with esbuild minification, React and React DOM external, no CSS or optional engines. The site runs a separate interactive Streamdown comparison with its code plugin. The SSR table was measured separately from the browser sample below.

## Browser comparison and independent sample

Run `python scripts/browser-consumer.py ../candidate-packs` from the checkout after generating the archives above. It builds [a standalone Vite client](../scripts/browser-consumer.jsx) in a temporary directory using public imports only. The app requests the last five rows from a local provider on click, filters them and renders two table rows, a pivot sum of 9 and host SVG bars of heights 40 and 50 from the same data. Switching to history removes the action.

Run again with `19.3.1 chromium` or `19.3.1 webkit` after the archive path. Install the matching Playwright browser and OS dependencies first. The same [SSR fixture](../scripts/hydration.mjs) must hydrate without a recoverable error or replacing its main element. Verify the counter, keyboard-ready panels and KaTeX fraction before switching to the standalone client.

Linux at 390 × 820. Both React views receive the same completed Arabic/English paragraph and subsequent slices, one per animation frame. Longer replies repeat mixed text, an emoji, list and fenced TypeScript. Markflow applies deltas and uses the optional Markdown cancel view. Streamdown 2.8.4 receives cumulative text in streaming mode with isAnimating, without added plugins. Its host drops the late delta. Markflow rejects it through Core.

Each cell shows **synchronous work / elapsed time** in milliseconds. The first value sums input and React flush calls including cancellation and a late event. It excludes deferred work and paint. Elapsed time includes frame waits through one frame beyond the last update. One warmup, then the median of three, alternating order. Other local checks ran concurrently. Frame pacing and environment variability preclude general speed rankings.

| Browser and React | UTF-16 units | Chunk | Markflow ms | Streamdown ms |
| --- | ---: | ---: | ---: | ---: |
| Chromium 151 · 18.3.1 | 277 | 9 | 38.8 / 563.4 | 69.2 / 564.6 |
| Chromium 151 · 18.3.1 | 277 | 72 | 4.2 / 131.3 | 8.9 / 131.1 |
| Chromium 151 · 18.3.1 | 4273 | 64 | 88.4 / 1182 | 247.2 / 1284.4 |
| Chromium 151 · 18.3.1 | 4273 | 256 | 55.0 / 347.5 | 127 / 359.6 |
| Chromium 151 · 18.3.1 | 12793 | 512 | 94.3 / 497.7 | 223.5 / 497.2 |
| Chromium 151 · 19.3.1 | 277 | 9 | 35.4 / 564 | 56.1 / 565 |
| Chromium 151 · 19.3.1 | 277 | 72 | 4.2 / 131.4 | 7.5 / 131 |
| Chromium 151 · 19.3.1 | 4273 | 64 | 60.3 / 1181.1 | 154.6 / 1181.4 |
| Chromium 151 · 19.3.1 | 4273 | 256 | 39.3 / 347.8 | 59.7 / 347.6 |
| Chromium 151 · 19.3.1 | 12793 | 512 | 126.8 / 530.9 | 181.6 / 481.2 |
| WebKit 26.5 · 19.3.1 | 277 | 9 | 68 / 557 | 74 / 544 |
| WebKit 26.5 · 19.3.1 | 277 | 72 | 8 / 124 | 16 / 125 |
| WebKit 26.5 · 19.3.1 | 4273 | 64 | 131 / 1187 | 354 / 1354 |
| WebKit 26.5 · 19.3.1 | 4273 | 256 | 55 / 350 | 157 / 403 |
| WebKit 26.5 · 19.3.1 | 12793 | 512 | 119 / 495 | 245 / 478 |

Both kept the selected Arabic word through append and cancellation on the sampled replies and retained the formatted list. Before opting in, Markflow showed both blocks as literal source. Neither path displayed the late suffix. This does not test selections inside arbitrary transformed content.

The URL probe supplied HTTPS, mailto, root-relative and fragment links plus javascript, data and protocol-relative inputs. Markflow rendered anchors for the first four. Streamdown rendered buttons for those labels. Neither offered an anchor or button for the final three. We did not follow links or test redirect destinations.

The 390 px cold Playground check recorded 773,932 decoded JavaScript bytes across 11 scripts on a local static server before loading optional panels. It checks that plotting and math panel chunks are absent, then deliberately blocks formula and Mermaid panel requests to verify source fallback. This measures a mobile viewport, not a physical device or network transfer.

## Standalone application and release checks

[The setup guide](../reference/preview.md) links npm installation, source checks and all experiment families. Run the pack command from this checkout. The full checker compares dry runs, actual tar paths and file bytes for Core (19 files), Data (18) and React (25). It checks all exported entry targets and the exact Core peer. The tutorial consumes the same three archives in a temporary Vite app, verifies SHA-512 against its lock, checks the scoped registry under SSR and validates report rows, projection data and two disconnected segments.

The published 0.1.1 starters were checked separately from npm, including the strict TypeScript examples, chat, Vanilla, Vue and Svelte. The 0.2.0 tutorial runs SSR, calculations, formatted DOM and reader examples in both archive and registry modes.

A local Vite dev run recorded 14 script requests on opening Preview.jsx, 16 cumulative after the fraction and 30 after the flowchart. The browser checks loading order and output, not fixed counts or production bytes. Blocking KaTeX preserves the TeX source. The cold Playground result above is a separate production build measurement.

Validate the exact artifacts offline with `python scripts/release.py v0.2.0 ../candidate-packs`. The [protected release](first-release.md#later-trusted-publishing) requires an owner release at the reviewed main tip and environment approval. Do not tag the feature branch. After all three packages resolve, verify integrity, provenance, the shared Core peer and a clean install before updating live-version labels and refreshing the reference.

## Browser and reader boundaries

- Copy [the DOM example](../reference/dom.md) into its own Core-only Vite app. The four browser hosts passed in Chromium. Plain DOM and the light-DOM Web Component also passed in Playwright Firefox 153 on Linux. Checks include Arabic selection on a completed paragraph through cancellation and finish, code direction, list links, quotes, table cells, blocked image requests and replay. Unchanged nodes at the same position retain identity. Rewritten text, shifted nodes, SSR and native framework hydration are outside this entry.
- The [reader examples](../reference/readers.md) use ai 7.1.20, @json-render/core 0.24.0, @a2ui/web_core 0.19.1 (v0.9.1 schema), @openuidev/lang-core 1.4.2 and @ag-ui/core 1.0.9 (1.0 event schema). The [add-on](../reference/extensions.md#local-add-on) is a local module, not evidence from another developer.
- Separate esbuild 0.25.12 browser ESM bundles (minified, then Node gzip) measured 2,224 / 1,061 bytes for core/dom and 4,875 / 2,080 for core/adapters. Each had one input, excluding parser, readers and host code. Neither entry appeared in Core or CommonMark input graphs. These are isolated module sizes, not full application costs.
- publint 0.3.25 passed for each package. A separate smoke app installed all three 0.1.1 packages from npm, switched to the three 0.2.0 local archives, then restored the original manifest and lock with npm ci. Arabic React SSR and a Data ratio passed at all three stages, with one shared Core. Remove 0.2.0-only imports before rolling back.

## Retrieval checks after publication

Run `node scripts/reference-tasks.mjs` for 24 baseline and eight customization tasks per language. Use `--prior` for the previous 32 pairs. Both sets retain source assertions. These are offline fixture checks only. The sample checks above exercise known code independently of retrieval.

Only after release, approval and indexing, query each prompt separately against `/hbx12/markflow` with the exact target version. Record the query, language, version, returned sources and a reviewed minimal example run in a clean app. If ranking is available, count the right source within three results (target at least 22/24 baseline in each language). Otherwise record source presence without claiming rank. Report customization separately out of eight. Require all starters to run. Block affected guides for invented APIs, version mixing, unsafe defaults or unavailable installs. Do not submit branch drafts.
