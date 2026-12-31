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
| CommonMark, GFM, RTL | Core and React suites, live copied tables and mixed CRLF code, stable selection on close | No claim of full spec coverage. Repeated GFM backlinks are opt-in. Validate citations and dialect conflict handling before adding academic profiles. |
| [Technical](../reference/formats.md) | Optional note landmarks, repeated footnote links, keyboard panels, host-approved standalone HTTPS images. Toggle Technical in the Markdown experiment. | No automatic image requests in default renderer. Missing wiki, grid tables, rich tab content, MDX and alternate dialect profiles. |
| [Math and flowcharts](../reference/diagram.md) | Browser checks for fractions, invalid TeX, blocked directives, theme changes and stale diagrams. Site injects KaTeX and Mermaid into package components. | Filtered MathML output only. Optional mathjs adapter for bounded derivatives, unit conversion, square determinants and inverse checks. No arbitrary MathML input, general CAS or unrestricted graph language. |
| [Data](../reference/data.md) | 10,000-row page, grouping, selected JSON export, immutable local approval and rollback. Coefficient editing, polynomial derivative and sampling with domain checks. | In-memory scans and paging, no virtual grid or server changes. No expression evaluation. |
| Charts | 11 single-field views plus 48 structured projections. ECharts 6 SVG SSR and browser smoke. | 59 of 136 targets. The other 77 remain unsupported. No Plotly or Vega-Lite adapter. |
| [Registry](../reference/extensions.md) | Immutable capability descriptions, alert and tab slots, trusted alias groups with Arabic labels, collision rejection, existing host callbacks and headless rendering | No dynamic imports from content. Keep tools and actions on trusted channels. |
| [SDK](../reference/sdk.md) | Text projection ignores non-text parts and stale generations. Existing AI SDK 7.1.20 fixture uses the real reader. | No live provider calls, generalized UI protocol or automatic tool execution. |
| Frameworks | React 19.3.1 browser and SSR, 18.3.1 SSR smoke. Framework-free Vanilla, Vue and Svelte samples | React 18 hydration and browser parity unverified. Vue and Svelte are host examples only. |
| Discovery | Local reference regeneration and bilingual examples | No remote refresh. After owner-authorized release and reindexing, verify the exact version and examples in both languages. |

For chart mapping, see [chartOptions](../packages/data/charts.js). The two bar orientations swap category and value axes. Step and area specialize line. Donut specializes pie. Radial uses a polar bar. Scatter uses a categorical axis. Funnel, pie and treemap require nonnegative values with a positive total. The host retains the original table for every result. No model-supplied renderer options are forwarded.

For manual acceptance, use VoiceOver in Safari on a Mac with keyboard navigation enabled. Read a mixed-language paragraph while a second paragraph streams, navigate to a copy button and link, then advance diagram steps with reduced motion. Record OS, browser, spoken labels, repeated text and focus changes. Ask an independent developer to reproduce installation and rollback from a fresh directory. These checks remain open.

## Structured chart coverage

Each name below selects a distinct projection. The 11 single-field options consume filtered report rows. The other 48 have independent editable fixtures in **Reports → Chart datasets**. Inspect [field schemas](../packages/data/charts.js), [sample data](../site/chartSamples.js) and [SSR checks](../site/check_charts.mjs). The browser checks that SVG appears, not pixel accuracy. All geo examples use a synthetic rectangle and a host-supplied map. The numeric bounds are 500 rows and absolute inputs up to 10¹² for structured projections. Numeric labels are category IDs unless a numeric axis is explicitly defined.

| Family | Covered / target | Implemented keys | Gaps include |
| --- | --- | --- | --- |
| Category | 10 / 14 | column, bar, grouped, stacked, percent, diverging, cleveland, slope, bump, radial | lollipop, dumbbell, bullet, range |
| Trends | 9 / 16 | line, multiLine, step, area, stackedArea, normalizedArea, sparkline, control, run | seasonal subseries, uncertainty bands |
| Distributions | 8 / 17 | histogram, kde, box, ecdf, qq, pp, agreement, survival | violin, forest, uncertainty bars |
| Relationships | 7 / 14 | scatter, bubble, parallel, radar, polar, heatmap, bubbleMatrix | density, scatter matrix, contours |
| Composition | 7 / 15 | pie, donut, treemap, sunburst, tree, radialTree, pyramid | packing, sets and clustering |
| Networks | 4 / 12 | sankey, dag, adjacency, circular | force, chord and edge bundling |
| Geography | 2 / 11 | geoSymbols, route | regional measures and geographic bins |
| Operations | 4 / 13 | funnel, pareto, gauge, progress | interval and scheduling views |
| Finance | 6 / 9 | candlestick, volume, depth, drawdown, bollinger, yieldCurve | OHLC bars, Renko and point-and-figure |
| Scientific | 2 / 15 | waveform, phase | 3D surfaces, fields and spectra |

Control limits, quartiles, ranks, hierarchy indexes and histogram counts are supplied by the caller. Phase plots connect paired states in input order and do not solve differential equations. Waveforms require ordered sample times. The graph and map fixtures demonstrate constrained rendering only. Open the [Data guide](../reference/data.md) for statistical definitions.

## Reproduce the measurements

The comparison table below records the first candidate snapshot at `4500567`. It predates the structured charts and calculator. Reproduce those numbers from that revision only.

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
| Markflow Core + React | 34.2 / 8.7 | 6403536 / 6397096 | 106028 / 32858 |
| Streamdown | 206.0 / 38.9 | 23667880 / 30551752 | 655294 / 202315 |
| react-markdown | 42.9 / 8.6 | 6767440 / 6785816 | 120620 / 37243 |
| markdown-it | 1.9 / 0.6 | 2204592 / 312536 | 147549 / 52501 |
| streaming-markdown | 0.2 / 0.1 | 56896 / 39792 | 15084 / 4405 |

Heap change is sampled immediately after processing relative to forced GC before each run. It includes temporary allocations and varies with GC. It is neither peak nor retained memory. Bundle sizes export root entries with esbuild minification, React and React DOM external, no CSS or optional engines. The site runs a separate interactive Streamdown comparison with its code plugin. Cross-library cancellation, selection retention, URL policy and assistive technology still need matched browser trials.

## Retrieval checks after publication

Run `node scripts/reference-tasks.mjs` to check the expected terms locally and print 32 paired prompts. This is a source check only. After approval and indexing of a released version, query each prompt separately against the verified library ID `/hbx12/markflow`, requesting the release version, relevant API and minimal example. Record retrieved source, compile or run the example in an isolated consumer after review, and reject wrong versions, invented APIs or unsafe defaults. Report correct answers out of 32 per language and list failures. Never submit a draft corpus.
