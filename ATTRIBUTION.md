# Third-party credits

Markflow uses the MIT-licensed mdast and micromark ecosystem for parsing and React for rendering. These runtimes remain external dependencies. The optional Shiki adapter uses a peer dependency.

The site uses Streamdown and @streamdown/code (Vercel, Apache-2.0), Shiki (Pine Wu and Anthony Fu, MIT) and Tailwind CSS (MIT). Vite generates THIRD_PARTY_LICENSES.md in the site build. Preserve the inventory and applicable license and notice files when distributing built assets. Review individual grammar and theme credits as well. Dependencies retain their own terms.

The site loads KaTeX 0.19.2 and Mermaid 13.0.0 modules (MIT) for optional experiments. Keep their copyright and permission notices with the build. The examples can install Vue 3.5.48, Svelte 5.63.0 and @sveltejs/vite-plugin-svelte 7.4.0 (MIT) in separate applications. Their runtimes are not shipped in Markflow archives. Preserve upstream notices when distributing those applications.

The five semantic SVG icons and step controls use geometry drawn for Markflow with AI assistance. The generated English reference expands Markflow's guide sources, examples and public declarations. It does not include third-party documentation or the external conformance fixture collections. The project license applies to project-owned material only. See [NOTICE](NOTICE).
The site optionally loads Apache ECharts 6.0.0 for reports. Keep [chart notices](site/public/chart-notices.txt) with the site. No chart engine is bundled in Data.

The optional calculator uses mathjs 15.1.1. Distribute the [math notices](site/public/math-notices.txt) with the site. The Data package takes a trusted backend as an argument.

The scientific gallery loads Plotly.js 3.3.1 on demand. Distribute its [MIT notice](site/public/plotly-license.txt) with the site.

Optional SVG layouts use D3 7.9.0 and d3-hexbin 0.2.2. Include the [layout notices](site/public/layout-notices.txt) when redistributing the site.

The React archive includes selected geometry from [Lucide](https://github.com/lucide-icons/lucide) via lucide-static 1.98.0. Keep both the ISC and Feather MIT notices in [LUCIDE-LICENSE](packages/react/LUCIDE-LICENSE) and the [site copy](site/public/lucide-license.txt). Reproduce the converted glyphs with `npm pack lucide-static@1.98.0` followed by `python scripts/icons.py lucide-static-1.98.0.tgz`. The script checks the archive digest, selects canonical node names by the bilingual term list, excludes the built-ins and numbered variants, and accepts only fixed geometric primitives.
