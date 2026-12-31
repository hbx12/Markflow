# Streaming

Feed one ordered sequence into each message generation. Use the latest returned document for every operation.

## Decode bytes once {#bytes}

If the transport emits bytes, reuse one decoder per generation and flush it at normal EOF. Save **decode.mjs** in either starter and run `node decode.mjs`. The split falls inside the first Arabic character. Expect `finished مرحبا Tokyo`. For malformed UTF-8 this strict decoder throws. Abort delivery and cancel the active generation. Skip decoding for strings.

{{sample:decode.mjs}}

## Deltas or snapshots {#input}

**append** adds only the new suffix. **snapshot** replaces the whole source. Sending “H” and then “Hi” as appends yields “HHi”. Use snapshots when the upstream sends the entire response so far.

## Recover a gap {#recovery}

Save **stream.mjs** and run `node stream.mjs`. The second append skips event 2. Replace the entire prefix with an authoritative snapshot before finishing.

{{sample:stream.mjs}}

Expect `gap 1` and then `finished Gate B4`. The missing event was never guessed. See [applyInput](#docs/core/apply) for conflicts and idempotent retries.

## Stop safely {#stop}

Pausing is a host decision. Stop delivering events and retain the document to resume. **finish** closes a normal reply. **cancel** ends the generation with literal fallback blocks. A new attempt needs a new generation.

Version 0.1.0 reparses the accumulated source on accepted updates. The unreleased 0.1.1 branch and this candidate can reuse a stable prefix on append. Long paragraphs, references and snapshots can still require a full parse. Batch small deltas in the host for long messages and measure in your own app with the [inspector](#docs/inspector).

## Keep reading after cancel {#reading}

Candidate archives only. Set `<Markflow document={doc} cancelView="markdown" />` on React or Basic. Core still marks cancelled blocks as fallback. The default source view is unchanged. In reading mode React uses the parsed Markdown tree, including open code as plain code. It bypasses host block, text, diagram and icon renderers, including extensions, highlighters and external media. Normal link navigation and explicit copy controls remain available. Copy the entire received prefix from `doc.source`, including delimiters and original line endings. A code copy contains the code body.

In [Playground](#play), choose Keep formatting on cancel. Try toggling after stopping. The full renderer attempts selection restoration for literal text in the same mounted message. Reopening a saved cancelled document is display-only. Save the phase as well as the text. Replaying into a fresh generation is a separate host decision. Never revive actions from a transcript.

In the [preview app](#docs/preview) run `node cancel.mjs`. Expect cancelled true true. A late append cannot change the CRLF source or remove emphasis from the stopped view.

{{sample:cancel.mjs}}
