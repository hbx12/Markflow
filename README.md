# <img src="site/mark.svg" width="38" alt=""> Markflow

Turn Markdown arriving in chunks into a document your application can render, inspect and replay. Keep the original source available for copying, even while a code fence is open.

[Developer reference](reference/index.md) · [First React render](reference/start.md) · [Without React](reference/vanilla.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

**Development snapshot · 0.0.0** — The three packages are unpublished. Use local archives from the same checkout. The examples run with synthetic data and require no model account.

## Try the bilingual site

From the repository root, use Node.js 24 and npm 11. npm needs access to third-party dependencies or a warm cache.

```sh
cd site
npm ci
npm run dev
```

Open the URL printed by Vite. Choose English or Arabic, then try these routes.

| Route | What to try |
| --- | --- |
| `#play` | Paste a reply, slow down playback and cancel it midway. |
| `#experiments/diagram` | Step through a request, change its colors and try an invalid node. |
| `#experiments/report` | Filter rows and check the result when the order count is zero. |
| `#compare` | Replay identical chunks through Markflow and Streamdown. This is a visual comparison, not a benchmark. |
| `#docs/start` | Build a small React client, then add streaming and message history. |

Stop the server with Ctrl+C. The site installs local package copies. Repeat `npm ci` in `site` after changing a package.

## Stream your first reply

Open a second terminal at the checkout root. The following POSIX shell commands pack Core, install it in a temporary app and run a complete example. On Windows use a Bash environment with Node and npm available.

```sh
app=$(mktemp -d)
npm pack ./packages/core --pack-destination "$app"
cd "$app"
npm init -y
npm install ./markflow-core-0.0.0.tgz
node --input-type=module <<'JS'
import { createDocument, applyInput } from '@markflow/core'

const revision = { messageId: 'flight', generation: 1 }
let doc = createDocument(revision)
for (const text of ['البوابة **', 'B4**']) {
  doc = applyInput(doc, { ...revision, kind: 'append', seq: doc.seq + 1, text })
}
doc = applyInput(doc, { ...revision, kind: 'finish', seq: doc.seq + 1 })
console.log(doc.phase, doc.source)
JS
```

Expect `finished البوابة **B4**`. The stars stay in the source. A Markdown renderer shows **B4** in bold. If your transport sends cumulative text, use a [snapshot instead of appending it](reference/stream.md). Core reparses the accumulated source on accepted updates. Measure long replies in your application.

## Choose a package

| Package | Role | Start here |
| --- | --- | --- |
| [@markflow/core](packages/core/README.md) | Immutable Markdown documents, revisions and stream events | [API](reference/core.md) · [Document contract](docs/en/contract.md) |
| [@markflow/react](packages/react/README.md) | Optional React 19 renderer with the matching Core peer | [Copy](reference/copy.md) · [Shiki](reference/highlight.md) · [Styling](reference/styles.md) |
| [@markflow/data](packages/data/README.md) | Typed rows, sorting, projection and exact ratios | [Report example](reference/data.md) |

Use [Vanilla JavaScript or TypeScript](reference/vanilla.md) to own the DOM. The [Vue and Svelte examples](reference/hosts.md) use host text views. Mermaid and math use optional site adapters. See [compatibility](reference/compatibility.md) for the tested scope.

Your host controls styling, trusted extensions, tool results and authorization. Markdown cannot approve an operation. Read the [rendering boundaries](reference/safety.md) before displaying untrusted input.

## Documentation for developers and agents

[Start with the reference index](reference/index.md). It lists public imports and includes expanded examples and declarations. [context7.json](context7.json) selects that reference for possible indexing. No external indexing is required to read it locally.

After installing the site, run `node site/docs/reference.mjs --check` from the root. Edit the bilingual guide sources and regenerate the English reference as described in the [site guide](site/README.md).

## Verify the archives and tutorial

From the root of a trusted checkout, follow the [test setup](CONTRIBUTING.md#test-your-change) and run `python3 scripts/check.py`. For just the package suites and archive checks, run `python3 scripts/check.py --packages`. The full run builds the site, replaces the browser clipboard and installs the copied examples in temporary applications.

[Contributor checks](.github/workflows/checks.yml) skip private repositories. After public access is approved, the workflow checks pull requests, pushes to main and manual runs when Actions is enabled. It has no publishing step. See the [maintainer checklist](docs/maintainers.md) for the separate release decisions.

## Community and license

Read the [contribution guide and DCO](CONTRIBUTING.md), [code of conduct](CODE_OF_CONDUCT.md) and [private reporting guidance](SECURITY.md).

Markflow is licensed under [Apache-2.0](LICENSE). Commercial use is free under its terms. See [NOTICE](NOTICE) and [third-party credits](ATTRIBUTION.md).
