# Markdown & RTL

Markflow 0.2.0-rc.0 · Source snapshot · npm examples pinned to 0.1.0 · [Reference](index.md)

The default entry uses GFM. Try headings, lists, quotes, emphasis, inline and fenced code, links, strikethrough, task lists and tables. Task checkboxes are read-only.

## Source and result

Pass this string to parseDocument. The escaped pipe belongs to one cell. The last line uses a Markflow extension.

**format.md**

~~~~md
## Gate **B4**

رحلة MF 204 إلى 東京.

- [x] Confirmed
- [ ] Boarding

| City | Zone |
| :--- | ---: |
| الرياض | A\|B |

:icon[globe, World, success]: Ready
~~~~

Check for two read-only task boxes, a single cell containing `A|B` and a globe icon.



## Direction and limits

Set lang and dir on the host. Paragraphs use automatic direction, code stays LTR and individual table cells can mix scripts. Prefer logical CSS properties. A single newline inside prose is typically a soft break. Use two trailing spaces or a backslash for a hard break.

Raw HTML remains text. Images use descriptions without downloads. Malformed final fences remain literal. GFM parsing does not guarantee the same output as every GitHub feature. For example, test footnotes and complex nesting with your own fixtures before relying on them.

## Selection during streaming

Keep the same mounted React instance. The full renderer tracks a single literal range across append and finish by block key and UTF-16 offsets, preserving direction when possible. It cannot restore arbitrary transformed text, deleted delimiters or remounted custom content. Default cancellation and generation changes skip restoration. The candidate markdown cancellation view attempts restoration. Scrolling and focus belong to the host.

## Technical blocks

Source candidate only. Pass `technical({alerts:true, tabs:true, next:renderBlock})` from `@markflowjs/react/technical` as renderBlock. Omit next for the built-in fallback. A completed quote starting with > [!NOTE] gets a note landmark. In a closed tabs fence, start each of 2–8 plain text panels with :: followed by a space and its title. Standalone HTTPS images need a trusted image callback returning true for an approved absolute URL. Restrict redirects and destinations with your CSP.

**@markflowjs/react/technical · TypeScript**

~~~~ts
import type { MarkflowProps } from './index.js'
type Renderer = NonNullable<MarkflowProps['renderBlock']>
export function technical(options?: {
  footnotes?: { document: MarkflowProps['document']; prefix:string; backLabel?:string }
  slots?: Partial<Record<'alert'|'tabs'|'grid'|'details'|'media'|'heading'|'diff'|'definitions', Renderer>>
  alerts?: boolean
  tabs?: boolean|'markdown'
  grid?: boolean
  definitions?:boolean
  diff?:boolean
  sections?:ReturnType<typeof sectionIndex>
  details?: boolean
  media?: ReadonlyMap<string,{kind:'video'|'audio';src:string;label:string}>
  image?: (absoluteHTTPS: string) => boolean
  next?: Renderer
}): Renderer
export function academic(options?: {
  prefix?:string
  wiki?:ReadonlyMap<string,string>
  citations?: ReadonlyMap<string,string>
  next?: MarkflowProps['renderText']
}): NonNullable<MarkflowProps['renderText']>
export function bibliography(citations:ReadonlyMap<string,string>,prefix:string,label?:string):import('react').ReactElement
export function sectionIndex(documents:readonly MarkflowProps['document'][],prefix:string):
  Map<MarkflowProps['document']['blocks'][number],{number:string;id:string}>
~~~~

## Return links and slots

Enable Technical in [Markdown](https://hbx12.github.io/Markflow/#experiments/markdown) with CommonMark unchecked. Pass `technical({footnotes:{document:doc,prefix:'reply7'},alerts:true,slots:{alert:(block,view)=>view()}})`. Recreate the renderer with each document snapshot. Use a unique stable prefix per message. Two references like A[^n] and B[^n] followed after a blank line by a definition starting with [^n]: produce two return links. Hosts using hash routing should handle note link clicks locally. Alert and tabs slots receive a trusted fallback. They never accept a component name from Markdown.

## Academic text

Enable Academic in [Markdown](https://hbx12.github.io/Markflow/#experiments/markdown) or set renderText to `academic({citations:new Map([['demo','Example source']])})` from `@markflowjs/react/technical`. Try `==result== x^2^ [@demo]`. Highlight, superscript and a host-supplied citation label apply within one plain text node up to 8192 characters. Unknown references stay literal. Escaped or decoded nodes keep the default rendering. This does not fetch sources or generate a bibliography.

## Local references and rich panels

Candidate archives only. In the Markdown experiment enable Academic and enter `[[Notes]] [@demo]`. Supply `academic({citations,prefix:'paper',wiki:new Map([['Notes','paper-cite-demo']])})` as renderText and place `bibliography(citations,'paper','References')` after the renderer. Use a stable unique prefix per message and a Map of approved citation keys to plain labels. The list includes every valid host entry. Wiki keys resolve to host element IDs only. Hash routers should intercept clicks on a[data-markflow-ref] and focus their own targets.

Enable Technical or use `technical({tabs:'markdown',details:true,grid:true})` as renderBlock. Rich tabs use the same titles as plain tabs. Details use the first line as a summary. Both parse the body once with the basic renderer without nested extensions. Each of these fences requires a closing delimiter and a body of at most 8,192 characters.

**undefined**

~~~~markdown
```tabs
:: Read
**Hello**
:: Try
- One
- Two
```

```grid
+---+---+
| A | B |
+===+===+
| 1 | 2 |
+---+---+
```
~~~~

Grid cells are plain text, measured in code points with up to 16 columns and 100 body rows. Consecutive pipe lines within a row form multiline cells. Spans are unsupported. For audio or video pass a media Map from short IDs to host-owned entries such as `{kind:'audio',src:'https://example.org/lesson.ogg',label:'Lesson'}`. An audio fence must contain only the ID. Restrict destinations and redirects with media-src CSP. Omit media for no loading. No MDX execution.

## Sections across files

Parse each trusted file separately and pass the ordered finished documents to `const sections = sectionIndex([intro,chapter],'book')` from the technical entry. Reuse the same block objects with `technical({sections,definitions:true,diff:true})`. Section numbers follow heading depth across documents. Map a wiki label to a section ID like book-section-2. Rebuild the index on edits. It never reads filenames or loads content. For numeric citations, give academic a key-to-number-label Map and bibliography the same keys with full host-formatted entries in citation order.

Use a closed definitions fence with one `API :: application interface` pair per line, up to 64. A diff fence visually marks added and removed lines. File headers stay plain. No patch execution or side-by-side alignment. Both use the 8,192 character body limit.
