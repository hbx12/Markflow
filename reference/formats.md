# Markdown & RTL

Markflow 0.1.1 · Source snapshot · npm examples pinned to 0.1.0 · [Reference](index.md)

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

Keep the same mounted React instance. The full renderer tracks a single literal range across append and finish by block key and UTF-16 offsets, preserving direction when possible. It cannot restore arbitrary transformed text, deleted delimiters or remounted custom content. Cancellation and generation changes skip restoration. Scrolling and focus belong to the host.
