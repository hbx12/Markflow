# Markdown & RTL

The default entry uses GFM. Try headings, lists, quotes, emphasis, inline and fenced code, links, strikethrough, task lists and tables. Task checkboxes are read-only.

## Source and result {#example}

Pass this string to parseDocument. The escaped pipe belongs to one cell. The last line uses a Markflow extension.

{{sample:format.md}}

Check for two read-only task boxes, a single cell containing `A|B` and a globe icon.

{{preview:format.md}}

## Direction and limits {#direction}

Set lang and dir on the host. Paragraphs use automatic direction, code stays LTR and individual table cells can mix scripts. Prefer logical CSS properties. A single newline inside prose is typically a soft break. Use two trailing spaces or a backslash for a hard break.

Raw HTML remains text. Images use descriptions without downloads. Malformed final fences remain literal. GFM parsing does not guarantee the same output as every GitHub feature. For example, test footnotes and complex nesting with your own fixtures before relying on them.

## Selection during streaming {#selection}

Keep the same mounted React instance. The full renderer tracks a single literal range across append and finish by block key and UTF-16 offsets, preserving direction when possible. It cannot restore arbitrary transformed text, deleted delimiters or remounted custom content. Cancellation and generation changes skip restoration. Scrolling and focus belong to the host.

## Technical blocks {#technical}

Source candidate only. Pass `technical({alerts:true, tabs:true, next:renderBlock})` from `@markflowjs/react/technical` as renderBlock. Omit next for the built-in fallback. A completed quote starting with > [!NOTE] gets a note landmark. In a closed tabs fence, start each of 2–8 plain text panels with :: followed by a space and its title. Standalone HTTPS images need a trusted image callback returning true for an approved absolute URL. Restrict redirects and destinations with your CSP.

{{types:react/technical}}

## Return links and slots {#notes}

Enable Technical in [Markdown](#experiments/markdown) with CommonMark unchecked. Pass `technical({footnotes:{document:doc,prefix:'reply7'},alerts:true,slots:{alert:(block,view)=>view()}})`. Recreate the renderer with each document snapshot. Use a unique stable prefix per message. Two references like A[^n] and B[^n] followed after a blank line by a definition starting with [^n]: produce two return links. Hosts using hash routing should handle note link clicks locally. Alert and tabs slots receive a trusted fallback. They never accept a component name from Markdown.

## Academic text {#academic}

Enable Academic in [Markdown](#experiments/markdown) or set renderText to `academic({citations:new Map([['demo','Example source']])})` from `@markflowjs/react/technical`. Try `==result== x^2^ [@demo]`. Highlight, superscript and a host-supplied citation label apply within one plain text node up to 8192 characters. Unknown references stay literal. Escaped or decoded nodes keep the default rendering. This does not fetch sources or generate a bibliography.
