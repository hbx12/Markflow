# Core API

Use `@markflowjs/core` for GFM by default. Import `@markflowjs/core/commonmark` for the same three operations restricted to CommonMark. Neither path requires React.

## parseDocument {#parse}

Pass a Markdown string and optional messageId, generation and dialect. Defaults are `document`, 0 and `gfm` on the main entry. Returns a frozen Document at seq 1 with phase finished. Non-string source, invalid revision or unknown dialect throws TypeError.

## createDocument {#create}

Pass a nonempty string messageId and a nonnegative safe integer generation, plus optional dialect. Returns an empty streaming Document with seq 0 and diagnostic null. Invalid identity throws TypeError. Keep this object in host state.

## applyInput {#apply}

Pass the current Document and an Input with matching revision, a positive safe integer seq starting at 1, and a kind. Append and snapshot require text. Finish and cancel need none. Returns the next Document. Nonpositive or unsafe sequence numbers throw RangeError for active matching inputs. Invalid operations throw TypeError.

- Finished or cancelled generations, foreign revisions, older valid events and exact repeats of the last event return the same object.

- Different content at the last sequence sets conflict. A skipped append or finish sets gap. These diagnostics block further append and finish.

- Recover with a newer snapshot, or one at the current sequence during a diagnostic. A newer cancel can also cross gaps. See the [runnable example](#docs/stream/recovery).

## Inspect a block {#blocks}

A Block has a stable key within a revision when matched, version, Markdown kind, immutable mdast data and raw source. Span uses UTF-16 offsets, end exclusive. dependsOn and targets connect reference labels to resolved links. open may change, ready can render now, fallback preserves the literal source. A ready block grants no permissions.

## Main declarations {#types}

{{types:core}}

## CommonMark declarations {#commonmark}

This entry defaults to commonmark. Passing a GFM document to its applyInput throws TypeError. Try the [minimal renderer](#docs/react/basic).

{{types:core/commonmark}}
