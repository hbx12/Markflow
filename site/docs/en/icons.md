# Icon library

Choose a glyph, then copy its text token, diagram or React setup. Size and color preview the surrounding CSS. Edit the label to describe the meaning in your language.

Paste the copied text or diagram in the [playground](#play) and enable **Icon library**. Turn it off to see the label fallback.

## Install and try {#install}

The five built-ins work with [the published starter](#docs/start). The optional collection requires matching 0.3.0 packages. For source testing run these commands in the repository root, then install the two resulting archives in your React app by absolute path.

{{run:npm pack ./packages/core ./packages/react}}

{{run:npm install /path/to/markflowjs-core-0.3.0.tgz /path/to/markflowjs-react-0.3.0.tgz}}

Once 0.3.0 is available on your registry, use the usual install. Verify both versions with `npm ls @markflowjs/core @markflowjs/react`.

{{run:npm install @markflowjs/core @markflowjs/react}}

## Text and diagrams {#render}

Save **Icons.jsx** beside the [starter](#docs/start/render), import `{ Icons }` from `./Icons.jsx` and render `<Icons />`. Expect a camera beside Ready and two labeled nodes. No remote icon service is involved.

{{sample:Icons.jsx}}

Import only approved names. For example, `CloudUpload` maps to `cloud-upload`. The gallery loads all 1,456 additional glyphs on demand. A production bundler can drop unused named exports. Avoid passing an entire namespace to the renderer.

## Labels and overrides {#labels}

The helper keeps globe, shield, cpu, server and database. Omitted icons fall back to labels. [Diagram](#docs/diagram) nodes retain text and hide decorative graphics from assistive technology. A repeated adjacent label is decorative in prose. Use CSS color and font-size on the parent for currentColor and 1em. For example, set `.markflow [data-tone=success] { color: teal; font-size: 1.2em }` for `:icon[camera, Photo, success]:`.

Use `iconAliases({camera:['كاميرا']}, renderIcon)` from [extensions](#docs/extensions) for trusted aliases. To restrict even built-ins, wrap the callback with your own name check and return null on denial. Never construct imports, SVG or actions from a message. Keep the packaged LUCIDE-LICENSE with redistributed graphics (Lucide 1.98.0 ISC and Feather MIT).

## React API {#api}

The re-export contains the named glyphs. Each has a canonical name and a render function. Pass a stable array of trusted glyphs to createIconRenderer once.

{{types:react/icons}}
