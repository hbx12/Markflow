# Markflow

Render streaming Markdown in React, inspect immutable documents in JavaScript or compute ratios from typed rows. This is a local development snapshot. It does not require a published Markflow package or model account.

- [Core](packages/core/README.md) owns Markdown, revisions and events. [Read the document contract](docs/en/contract.md).
- [React](packages/react/README.md) renders the document with optional styling, block copy, extensions and highlighting.
- [Data](packages/data/README.md) works independently of Core and React.

## Find the right API

Open the [developer reference](reference/index.md) for the public import inventory, code samples and declarations. The [step player](reference/diagram.md), [copy controls](reference/copy.md) and [theme variables](reference/styles.md) are configurable. The Vue and Svelte examples are host text views. The optional Mermaid and math previews belong to the site.

## Start the site

Use Node 24 and npm 11. Run these commands from the checkout root in a POSIX shell.

```sh
for dir in packages/core packages/data packages/react; do
  (cd "$dir" && npm ci && npm test) || exit 1
done
cd site
npm ci
npm run build
npm run dev
```

Open the printed URL with `#docs/start` for the local archive installation and first React render. Run its setup block from the checkout root in another terminal. Use `#docs/vanilla` for JavaScript and TypeScript without React, or `#docs/hosts` for optional Vue and Svelte clients. Explore the interactive catalog at `#experiments`. Try `#play` for an editable local stream, or `#compare` for synchronized renderer examples. The site uses local package copies. Repeat its installation after package changes.

## Regenerate the reference

From the root after installing the site, run `node site/docs/reference.mjs --check`. After changing guide sources or APIs, reinstall local package copies in site, run `node site/docs/reference.mjs` and review the resulting Markdown diff. The owner configuration selects reference/ for documentation tools. It neither grants access nor establishes an indexed version.

## Verify the archives and tutorial

From the built site directory, use Python 3, Python Playwright and Chromium on PATH. The browser checks overwrite the system clipboard. The tutorial checks copied files against their sources and installs all three local archives into a temporary application.

```sh
copies=$(mktemp -d)
python3 check.py "$copies"
python3 check.py --lab
python3 check.py --experiments
python3 check_eol.py
python3 check_tutorial.py "$copies"
```

See the [site guide](site/README.md) for more details. Keep actions and authorization in the host. Treat Markdown as untrusted input.

## License

See [Apache-2.0](LICENSE), [NOTICE](NOTICE), [third-party credits](ATTRIBUTION.md) and [contribution terms](CONTRIBUTING.md).
