# Icons & diagrams

The full renderer recognizes icons in prose and validated diagram fences. Use `@markflowjs/core/semantic` to inspect the same data outside React.

## iconParts {#icons}

Pass decoded text and its original Markdown slice. The result mixes strings and SemanticIcon objects. Write `:icon[globe, World, success]:`. Label defaults to name. Tones are info, success, warning and danger. A following repeated label makes the icon decorative. Escaped or invalid syntax remains text.

Built-ins are globe, server, database, cpu and shield. Unknown names fall back to labels. Use [extensions](#docs/extensions) for custom names.

## readDiagram {#read}

Pass a ready top-level diagram code block with no metadata. The default accepts a simple graph. Invalid input returns undefined and the default renderer keeps readable code. Try this Markdown.

{{sample:path.md}}

Expect one edge from Browser to Server. This static diagram has no playback controls.

{{preview:path.md}}

## Step diagrams {#steps}

In the [React starter](#docs/start), save **Steps.jsx** next to main.jsx. Import `{ Steps }` from `./Steps.jsx` and replace the Markflow element with `<Steps />`. Press تقدم to move from Browser to Server and verify 2 / 2. [Try the step player](#experiments/diagram).

{{sample:Steps.jsx}}

Pass `{ steps: true }` for D2. Save **diagram.mjs** and run `node diagram.mjs` for 2 and World. React provides step navigation. Automatic playback stops under reduced motion. Pass renderDiagram or renderIcon as null for a text alternative.

Use `<Markflow document={doc} steps={ { locale: 'ar', labels: { next: 'تقدم' } } } />`. The default locale is English. Override previous, next, play, pause, restart, group and manual with labels. Use progress(current, total) for the one-based counter and renderIcon(control) for decorative glyphs. Use `steps={false}` for a static graph with ordered instructions. To replace the whole player, intercept the block with renderBlock and return a trusted host component.

{{sample:diagram.mjs}}

## Limits {#limits}

The candidate uses the optional MermaidView adapter with a site-provided engine. In **site/Experiments.jsx**, pass a trusted palette to Flow, for example `palette={ { ...palette, stroke: '#126659', arrow: '#126659' } }`. The adapter accepts six-digit hex colors for surface, node, stroke, text, edge and arrow. Keep colors outside Markdown. The experiment lets you try your own accent and corners.

[Try the optional Mermaid adapter](#experiments/mermaid). It accepts one closed mermaid fence of up to 2,048 UTF-16 units with up to 24 simple flowchart edges. Disable the site adapter to inspect the source. Directives, URLs and arbitrary styles stay unsupported. The host redraws the sanitized image on color changes.

The JSON body is limited to 32 KiB and eight nesting levels. Use 1–24 unique nodes, up to 48 edges with known endpoints and no groups beyond an empty list. IDs allow 1–64 Unicode letters or numbers and underscore, colon, dot or hyphen. Labels are nonblank, up to 256 UTF-16 units, without control or bidi override characters. D2 needs 1–48 unique steps with text and distinct existing node IDs in each nonempty focus list.

{{types:core/semantic}}

## Optional engines {#engines}

Candidate only. Lazy-load the host wrapper as in [math](#experiments/math) and [flowcharts](#experiments/mermaid). Pass the KaTeX module to MathView from `@markflowjs/react/math` as engine. Up to 512 TeX characters become filtered MathML in the browser. Pass an async function returning SVG from a trusted, strict Mermaid instance to MermaidView from `@markflowjs/react/mermaid`. Use six-digit hex colors. Supply the original fence as children for fallback. Neither module installs an engine.

{{types:react/math}}

{{types:react/mermaid}}
