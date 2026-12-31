# Markflow site

[Markflow](https://hbx12.github.io/Markflow/) is a bilingual React site with [English and Arabic guides](https://hbx12.github.io/Markflow/#docs/start). Examples use local Markdown and synthetic data. No backend, API key, registry release of Markflow or deployment is required.

[0.2.0 quickstart](../reference/preview.md) tests a standalone application. For this local site open `#docs/preview` to explore each family. The published website follows main and may differ.

## Local development

Use Node 24 and npm 11. From the checkout root run:

```sh
cd site
npm ci
npm run dev
```

Open the local URL printed by Vite. Try **Diagram**, select a node after the fence closes, then open **Compare** and pause both renderers. In **Docs**, choose React (`#docs/start`), Vanilla JS / TS (`#docs/vanilla`) or the optional Vue and Svelte host examples (`#docs/hosts`). Each starter uses a separate local application. Run the React or Vanilla setup block from the checkout root in another terminal. The npm Vue and Svelte examples build on the Vanilla setup. For formatted mounts in 0.2.0, use DOM · 0.2 (`#docs/dom`). For optional protocol readers use `#docs/readers` in the archive app.

npm installs copies of the local packages. Repeat `npm ci` here after changing the packages. The site owns all layout and interaction in `style.css`, `Stream.jsx` and `Wave.jsx`. The local diagram example demonstrates a host renderer for the sample path. The comparison feeds the same local prefix to Markflow and the actual Streamdown 2.8.4 React component in streaming mode with default controls. It loads [@streamdown/code](https://streamdown.ai/docs/plugins/code) 2.0.2 and scans both official distribution folders using [Tailwind v4](https://streamdown.ai/docs/getting-started). Markflow uses its optional highlight adapter. Both use Shiki 4.8.2 and GitHub token colors. The timer requests nine Unicode code points per tick at 115 ms intervals. Browser scheduling and asynchronous highlighting can affect when output appears. The preset comparison excludes Markflow-specific icons and diagram JSON. Local sample latencies are illustrative data. The replay interval and chunk count do not measure renderer speed.

## Guided experiments

Open `#experiments`. Search and press Enter on desktop or use the grouped selector on mobile. Copy the source before changing example or language. Drafts are in memory and separate from `#play`. The site caps previews at 4,096 UTF-16 units. This is a host policy.

- Text and streams cover Markdown dialects, table copy, open code, selection and cancellation.
- Visuals cover custom rendering, headless mode, icons and diagram steps. The site loads KaTeX (restricted MathML, 512 characters) and Mermaid (simple flowchart edges only, 2,048 characters, up to 24 edges) on demand. Both preserve source on rejection. Version 0.2.0 uses the optional React math and Mermaid entries with host engines. Use the same 0.2.0 adapters in a standalone app via the [engine guide](../reference/preview.md#math-on-demand).
- Host integrations use Markflow Data for a weighted report with host-drawn bars, validated extensions, local seat approval and read-only message snapshots. No real reservations, tool calls or persistence. Use synthetic aliases only.
- Boundaries cover sequence gaps, snapshot recovery and inert untrusted input.

After building, run `python3 check.py --experiments` with Python Playwright and Chromium. This replaces the browser clipboard and exercises all 14 examples under a project subpath.

## Playground

For a mixed Arabic and English reply, open `./#play/rtl` and press Play. Select the opening paragraph while the table streams in. This preset has a separate in-memory draft and leaves the interface language unchanged.

Open `./#play` or follow the home page Playground link. Paste synthetic Markdown. Editing ends playback and previews the full draft. Play starts a new generation. Pause keeps the active document, Cancel retains the received source, and Replay starts over. The visible editor requests one chunk of up to nine code points every 35, 115 or 350 ms. Background tabs and offscreen panels suspend the timer. Reduced motion starts with a static preview and allows manual playback.

The editor keeps its draft in app memory across hash navigation. Reload to clear it. The 4,096 UTF-16 unit preview limit is a site choice to bound repeated parsing. Longer drafts remain editable. Avoid secrets and remember that copying writes to the system clipboard.

**Compare with Streamdown** renders the same current prefix alongside Markflow. Unlike the fixed samples, the custom Streamdown path skips raw HTML and renders links and images as text to avoid fetching pasted resources. Highlight toggles both adapters. Headless and block copy settings affect only Markflow. Cancellation is a Markflow event, while Streamdown retains the text received so far. Neither comparison measures speed.

Run `python3 check.py --lab` after building to test the editor separately. This check replaces the clipboard, pastes a synthetic reply and exercises both renderers under a local project subpath.

## Static build and future GitHub Pages use

```sh
npm run build
npm run preview
```

Only the contents of `site/dist/` belong in the Pages artifact. Relative assets and hash routes such as `./#docs/start` work under a project directory with a trailing slash. Canonical and social metadata point to the public Pages URL. Runtime assets remain relative. Review the generated files, dependency notices and intended access before any future publication. The [Pages workflow](../.github/workflows/pages.yml) skips private repositories. Follow the [launch checklist](../docs/maintainers.md#github-pages) when updating Pages.

After building, run `python3 check.py` from this folder with the [pinned Playwright browser](../CONTRIBUTING.md#test-your-change). The check serves the generated files at a temporary local `/project/` URL. It exercises controls, reduced motion, layout and links in both languages and **overwrites the clipboard** during the documentation check. It does not execute copied code.

## Editing and testing the guides

Open `./#docs/overview`. Add matching Markdown files under `docs/en` and `docs/ar`, with the same slug in the group list in `docs/catalog.mjs`. Start with an H1 and give every H2 a stable key, for example `## First render {#render}`. Link to that section with `#docs/start/render`. Keep keys and directives in the same order in both languages.

Use a separate paragraph for each directive. Use `{{sample:main.jsx}}` for a file from `docs/samples`, `{{run:npx vite}}` for a terminal command, `{{preview:format.md}}` for rendered Markdown and `{{types:core}}` for a public declaration. The build checks translation structure, internal guide links and coverage of installed public declarations. Keep examples synthetic. Only include files suitable for the site.

After building, verify the guide journey alone and run the copied examples in a fresh temporary app with Node 24 and npm 11.

```sh
copies=$(mktemp -d)
python3 check.py "$copies" --guides
python3 check_tutorial.py "$copies"
```

Use a trusted checkout. The second command checks clipboard files against the sources, runs the checked-in setup scripts from the repository root and installs additional third-party dependencies for the fixtures. Set `npm_config_offline=true` with a warm cache to avoid registry requests. The harness runs the strict TypeScript consumer, checks nine Node outputs and exercises the starter, chat and component examples in Chromium on loopback. It compares Core and Data lockfile integrity across both npm setups. When the full CI checker supplies a tarball directory, the harness substitutes those files for the pinned npm specs and verifies all three installed digests against the tested files. It also checks the standalone TypeScript example, inspects the installed trees for React and tests the Vanilla DOM, Vue and Svelte views in separate temporary apps. Only the test apps install Vue or Svelte. Both registry and archive checks run the formatted views, selection and cancellation in four browser hosts and the five bounded reader examples. The DOM starter installs Core without Data or React. No model or provider credentials are required.


## Attribution

The build emits THIRD_PARTY_LICENSES.md with Vite's dependency license inventory. Preserve it with the static files. Streamdown and @streamdown/code are Apache-2.0 (Vercel), Shiki is MIT (Pine Wu and Anthony Fu) and Tailwind CSS is MIT. Review upstream grammar and theme credits and the project LICENSE and NOTICE before distribution. The generated inventory is not a legal review.

## English agent reference

From the checkout root, after a fresh site installation, run `node site/docs/reference.mjs` and then `node site/docs/reference.mjs --check`. Review the diff in `reference/`. The generator uses the same guide expansion as page copy and checks the installed entry files against the checkout. It loads trusted local package exports to compare runtime names with declarations. The English index inventories JavaScript, types and the optional stylesheet. Keep the bilingual site sources authoritative. Do not edit generated pages by hand. Context7 indexes `/hbx12/markflow`. Regeneration alone does not refresh that external index.
