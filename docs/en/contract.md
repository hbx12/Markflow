# Markflow syntax, document and extension contract

**Scope.** This baseline describes the published 0.1.0 packages. The core rules below are regression targets for this implementation. The semantic profile and React registry are experimental and versioned separately. No 1.0 release, cross-version persistence format or compatibility guarantee is implied.

## Markdown and source

Use `@markflowjs/core` with decoded JavaScript strings. GFM is the default dialect. Select `commonmark` to disable the GFM extensions. Both use mdast. Test the syntax you need in your renderer. Structural matches do not imply byte-identical HTML. Preserve the original source, including CRLF, indentation, language, filename metadata and separators. Use one streaming decoder for byte chunks.

Semantic syntax lives inside Markdown. Core parsing alone produces ordinary text and code nodes, including for malformed or unsupported extension requests. Parsing never registers components, authorizes actions or executes HTML. A renderer must apply its own URL and HTML policies. The default React view displays literal HTML and keeps blocked link labels.

## Immutable document

[Public types](../../packages/core/src/index.d.ts) describe the in-memory shape. Use returned documents directly. Reconstruct from trusted revision metadata and source instead of fabricating internal fields.

| Field | Meaning |
| --- | --- |
| messageId, generation | Nonempty string and nonnegative safe integer identifying one reply attempt. Start a fresh document on regeneration. |
| dialect, source | Fixed grammar and exact accumulated string. |
| phase, seq, diagnostic | streaming, finished or cancelled. Last accepted sequence number. Diagnostic is null, gap or conflict. |
| blocks | Frozen root blocks in source order. Each kind matches its mdast data.type. |
| span, raw | Half-open UTF-16 offsets into source. raw equals source.slice(start, end). Separators may fall outside blocks. |
| key, version | Opaque identity and positive revision local to this block. A change in state, position, data or resolved targets may advance the revision. |
| dependsOn, targets | Reference dependencies and corresponding destinations with optional titles. Unresolved targets may be undefined. Treat URLs as untrusted. |

Appends match blocks at their starting offsets. A snapshot can preserve identical blocks in unambiguous unchanged edges. Do not key by text or assume arbitrary moved blocks retain identity. Parsing strategy is internal. Version 0.1.0 reparses the whole source. The development build can resume appends after a top-level heading or paragraph followed by a blank line when earlier text contains no opening square bracket. Snapshots, finish and cancel still parse the whole source.

### Transitions

`parseDocument(source, options)` yields a finished document at sequence 1. Defaults are messageId `document` and generation 0. `createDocument({ messageId, generation, dialect })` starts streaming at sequence 0 with empty source and blocks. Invalid revision or dialect throws TypeError.

Call `applyInput(doc, input)` and keep its return value. Supply the same revision, a positive safe integer seq, and a kind. The following rules apply in order.

1. Terminal documents and other revisions ignore incoming events. For the active revision invalid sequence numbers throw RangeError. Unknown operations and non-string append or snapshot text throw TypeError.
2. Older valid events are ignored. At the current sequence an identical kind and text retries harmlessly. A different event sets conflict. A snapshot at the current sequence can instead repair an existing diagnostic.
3. Append and finish require the next sequence. Skipping sets gap without advancing the source or sequence. A diagnostic blocks further advancing appends and finishes until recovery.
4. Append concatenates text. A trusted snapshot replaces the full string and may skip ahead. Finish finalizes it. A newer cancel may also skip ahead and keeps the received prefix. Accepted operations clear diagnostics. Neither terminal phase can reopen.

### Block states

- Cancellation makes every block fallback. Keep the literal content visible.
- For a root fenced code block whose raw slice starts with at least three backticks or tildes, the closing line must use the same marker at least as many times, with up to three leading spaces and only trailing spaces or tabs. Without closure it stays open and becomes fallback on finish. A closing line at the streaming boundary remains open until its ending is stable or the document finishes. A trailing lone CR can still become CRLF.
- Other blocks become ready on finish or when followed by another block. The streaming tail stays open unless followed by a blank line (LF or CRLF with optional spaces or tabs). A trailing list or indented code block can continue across blank lines.
- Ready describes syntax only. A ready code block may still fail every semantic check.

## Experimental semantic readers

Import `iconParts` and `readDiagram` from `@markflowjs/core/semantic`. Neither requires React. Names use 1–64 Unicode letters, numbers or characters from `_:.-`. Labels are nonblank strings of at most 256 UTF-16 units excluding U+0000–001F, U+007F, U+202A–202E and U+2066–2069.

### Inline icons

Use `:icon[name]:`, `:icon[name,label]:` or `:icon[name,label,tone]:`. Fields are trimmed. Omitted label defaults to name. Tone is info, success, warning or danger. The body allows 1–350 UTF-16 units excluding brackets and CR/LF. Commas separate fields. Pass decoded prose and its raw slice. The reader checks matching literal tokens, odd backslash escapes and paired dollar spans. Invalid tokens remain text. A label repeated immediately after optional whitespace marks an icon decorative. Recognition neither guarantees a graphic nor grants registration.

### Diagram data

Both diagram and component readers require a ready root code fence with the exact lowercase language, no metadata, and a literal opening line with only optional spaces or tabs around the language after the marker.

~~~diagram
{"title":"رحلة Trip","direction":"horizontal","nodes":[{"id":"أ","label":"Start"},{"id":"東京","label":"End"}],"edges":[{"from":"أ","to":"東京"}]}
~~~

Read the code value as JSON limited to 32,768 UTF-8 bytes and eight nested containers. Reject duplicate decoded keys, extra fields, invalid labels and unresolved IDs. Failure returns undefined. Preserve code as the fallback.

| Object | Required fields | Optional fields |
| --- | --- | --- |
| Base diagram (D0) | title label, horizontal or vertical direction, 1–24 nodes, 0–48 edges | groups may only be an empty array |
| Node | unique id name, label | icon name |
| Edge | from and to node IDs | boolean bidirectional |
| D2 step | unique step id name, text label, nonempty focus array of distinct existing node IDs | none |

D0 omits version entirely. A walkthrough adds exactly `"version":"D2"` and 1–48 steps. Enable it with `readDiagram(block, { steps: true })`. Other versions and disabled walkthroughs fall back. This option still accepts D0.

## Experimental React host registry

The [registration API](../../packages/react/README.md#register-and-replace-extensions) lives at `@markflowjs/react/extensions`. Core leaves component payloads opaque. Keep host code and schemas outside model output.

~~~component
{"component":"shop.card","version":1,"props":{"title":"Trip"}}
~~~

- Begin with `createExtensions()`. Store the new registry returned by add or replace and pass its props to Markflow. Definitions supply kind, id, positive safe integer version, nonblank source string and render function. Components also require parse. An ID has two segments matching `[a-z][A-Za-z0-9_-]*` separated by a dot for components or a colon for icons. Maximum total length is 64. These IDs are narrower than semantic names.
- Duplicate add and missing or incompatible replace throw without modifying previous registrations. Replacement keeps the original component parser. Inline icon tokens select by name without a version field. Registry versions are independent of npm versions, diagram versions and block revisions.
- A component code value accepts at most 8,192 UTF-16 units. After JSON.parse the object must contain exactly component (string), version (safe integer matching the installed component) and props (non-null non-array object). This reader lacks the diagram duplicate-key and nesting checks. Host parse must validate and project allowed fields before rendering. Never spread untrusted props onto DOM elements.
- Only a matching host registration may render. Missing registrations, rejected props, thrown parser or factory errors and invalid elements keep the default block view. Icon lookup delegates missing entries to the built-in graphic resolver. Failed custom icons use the label or nothing when decorative. Client error boundaries cannot recover arbitrary server rendering failures. Model text alone cannot dispatch actions. Keep tool results and history under the [host message contract](../../packages/react/README.md#host-messages-and-history).

## Verify the baseline

From the repository root with Node 24, install the core dependencies only and run the [neutral vectors](../../packages/core/test/contract.test.js) and document tests.

```sh
(cd packages/core && npm ci && node --test test/contract.test.js test/document.test.js)
```

The separate [registry checks](../../packages/react/test/extensions.test.js) require React and exercise actual host registration and SSR fallback.

```sh
(cd packages/react && npm ci && node --test test/extensions.test.js)
```
