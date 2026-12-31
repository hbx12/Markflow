# Optional modules · 0.2.0-rc.0

Branch build only. The [registry starters](../reference/start.md) still use the published baseline. For this candidate use Node 24.22.3 and npm 11.19.1, follow [test setup](../CONTRIBUTING.md), then run from the checkout:

```sh
python scripts/check.py --artifacts ../candidate-packs
```

In an adjacent empty consumer directory, run:

```sh
npm install ../candidate-packs/*.tgz react@19.3.1 react-dom@19.3.1
```

Keep all three versions together. Store the previous lock and manifest for rollback. Restore both and run npm ci to revert, then remove candidate imports before starting the old app. During review, reinstalling all three 0.1.0 archives together resolved one Core and rendered Arabic strong text via React SSR. No changes to persisted messages are required by the new opt-in modules.

## Acceptance matrix

| Area | Candidate evidence | Limits and next acceptance check |
| --- | --- | --- |
| CommonMark, GFM, RTL | Core and React suites, live copied tables and mixed CRLF code, stable selection on close | No claim of full spec coverage. Repeated GFM backlinks are opt-in. Academic is a single-node text transform for marks, superscripts and host-resolved citations. Bibliographies use host entries only. No cross-node parsing. |
| [Technical](../reference/formats.md) | Optional note landmarks, repeated footnote links, keyboard Markdown panels, collapsible sections, fixed-width multiline grid fences and host-approved standalone HTTPS images. Toggle Technical in the Markdown experiment. | No automatic image requests in default renderer. Wiki links target host DOM IDs. Audio and video use approved IDs only. MDX is not executed. |
| [Math and flowcharts](../reference/diagram.md) | Browser checks for fractions, invalid TeX, blocked directives, theme changes and stale diagrams. Site injects KaTeX and Mermaid into package components. | Filtered MathML output only. Optional mathjs adapter for bounded derivatives, unit conversion, square matrix products, solves, determinants, inverse checks, fractions and sample/population deviation. Polynomial definite integrals use coefficients. No arbitrary MathML input, general CAS or unrestricted graph language. |
| [Data](../reference/data.md) | 10,000-row virtual table, filtering, grouping, paging, CSV and selected JSON export, immutable local approval and rollback. Coefficient editing, polynomial derivative and sampling with domain checks. | Variable heights supplied by the host. Filtering, sorting and export operate on loaded rows. Host owns page retrieval and persistence. No expression evaluation. |
| Charts | 136 distinct example projections across ECharts, Plotly and D3. See the fixture matrix below. | 3D requires WebGL. No arbitrary chart options, universal dataset support or Vega-Lite adapter. |
| [Registry](../reference/extensions.md) | Immutable capability descriptions, alert and tab slots, trusted alias groups with Arabic labels, collision rejection, scoped permissions and aliases, revocation and read-only history, host callbacks and headless rendering | No dynamic imports from content. Keep tools and actions on trusted channels. |
| [SDK](../reference/sdk.md) | Text projection ignores non-text parts and stale generations. Existing AI SDK 7.1.20 fixture uses the real reader. | No live provider calls, generalized UI protocol or automatic tool execution. |
| Frameworks | React 19.3.1 browser and SSR, 18.3.1 SSR smoke and production Chromium client. Framework-free Vanilla, Vue and Svelte samples | React 18 hydration and cross-browser parity unverified. Vue and Svelte are host examples only. |
| Discovery | Local reference regeneration and bilingual examples | No remote refresh. After owner-authorized release and reindexing, verify the exact version and examples in both languages. |

For chart mapping, see [chartOptions](../packages/data/charts.js). The two bar orientations swap category and value axes. Step and area specialize line. Donut specializes pie. Radial uses a polar bar. Scatter uses a categorical axis. Funnel, pie and treemap require nonnegative values with a positive total. The host retains the original table for every result. No model-supplied renderer options are forwarded.

For manual acceptance, use VoiceOver in Safari on a Mac with keyboard navigation enabled. Read a mixed-language paragraph while a second paragraph streams, navigate to a copy button and link, then advance diagram steps with reduced motion. Record OS, browser, spoken labels, repeated text and focus changes. Ask an independent developer to reproduce installation and rollback from a fresh directory. These checks remain open.

## Format and host boundaries

- Technical formatting is opt-in. Tab and details bodies parse with Basic once. Even a nested closed media fence stays code. Source fidelity, missing terminators, CRLF splits, escaped delimiters, dollar prices and link labels have targeted tests in [optional.test.js](../packages/react/test/optional.test.js). The default renderer does not load remote assets. Audio/video acceptance here checks generated elements, not playback or captions.
- Academic text recognizes citation keys, highlights, superscripts and approved wiki labels in individual text nodes. Enable Academic in Markdown and paste `[[Notes]] [@demo]`. The host supplies the list and unique IDs. This does not implement Pandoc, MyST or Markdown Extra as dialects. Automatic numbering, citation styles, definition lists, file groups, full editing syntax, inline diffs, responsive media sources, merged grid cells and a trusted MDX build pipeline remain outside this fixture set.
- [Table API](../reference/data.md) indexes host-provided heights and preserves selected IDs across page boundaries. Keyboard checks include Home, End and Page Down on Arabic mobile. Pivot cells count observations and sum integers exactly. JSON input uses the host schema. CSV export is for spreadsheets, not a round-trip import format.
- [Local load simulation](../packages/data/test/modules.test.js) allocates ten rows for two five-row reads out of a logical ten million. Superseded success and delayed failure cannot replace a newer page. No remote server, full-dataset throughput, automatic DOM measurement, cross-page database transactions or concurrent write resolution was tested.
- [Scoped extensions](../reference/extensions.md) carry host locale and direction. Revoke before changing permissions. Previously captured request handlers then stop forwarding. Re-render with new props to update mounted controls. The host must still check permissions and cancel ongoing work.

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
| Markflow Core + React | 38.8 / 12.3 | 6150560 / 6393456 | 106090 / 32882 |
| Streamdown | 232.3 / 36.1 | 14070480 / 30073472 | 655294 / 202315 |
| react-markdown | 41.7 / 10.1 | 6675192 / 6757552 | 120620 / 37243 |
| markdown-it | 2.6 / 0.8 | 1850512 / 315168 | 147549 / 52501 |
| streaming-markdown | 0.3 / 0.2 | 45104 / 39792 | 15084 / 4405 |

Heap change is sampled immediately after processing relative to forced GC before each run. It includes temporary allocations and varies with GC. It is neither peak nor retained memory. Bundle sizes export root entries with esbuild minification, React and React DOM external, no CSS or optional engines. The site runs a separate interactive Streamdown comparison with its code plugin. Matched URL policy and assistive technology trials remain open. The SSR table was recorded at the chart milestone, before the optional table and technical additions.

## Browser comparison and independent sample

Run `python scripts/browser-consumer.py ../candidate-packs` from the checkout after generating the archives above. It builds [a standalone Vite client](../scripts/browser-consumer.jsx) in a temporary directory using public imports only. The app requests the last five rows from a local provider on click, filters them and renders two table rows, a pivot sum of 9 and host SVG bars of heights 40 and 50 from the same data. Switching to history removes the action.

Linux, Chromium 151.0.7922.34, React 18.3.1 production, 390 × 820. Both renderers receive a completed Arabic/English paragraph then identical slices of a list, 277 UTF-16 units total. One update per animation frame. No plugins. Timings sum synchronous input and React flush work including cancellation and one late event. They exclude waiting for frames and painting. One warmup then median of three, with other local tests running. These numbers describe one short example and are not speed guarantees.

| Renderer | 9 units (ms) | 72 units (ms) | Result after cancellation |
| --- | ---: | ---: | --- |
| Markflow candidate | 35.8 | 7.3 | Core cancels and ignores late input. Both blocks display literal Markdown. |
| Streamdown 2.8.4 | 78.4 | 9.1 | Host stops supplying new text and sets isAnimating false. 16 list items stay rendered. |

Both kept the selected Arabic word during append, rendered 16 list items before cancellation and excluded the late suffix. This compares different cancellation contracts. It does not test selection across arbitrary edits or after cancellation.

## Retrieval checks after publication

Run `node scripts/reference-tasks.mjs` to check the expected terms locally and print 32 paired prompts. This is a source check only. After approval and indexing of a released version, query each prompt separately against the verified library ID `/hbx12/markflow`, requesting the release version, relevant API and minimal example. Record retrieved source, compile or run the example in an isolated consumer after review, and reject wrong versions, invented APIs or unsafe defaults. Report correct answers out of 32 per language and list failures. Never submit a draft corpus.
