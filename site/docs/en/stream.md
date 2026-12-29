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

Version 0.1.0 reparses the accumulated source on accepted updates. The development build can reuse a stable prefix on append. Long paragraphs, references and snapshots can still require a full parse. Batch small deltas in the host for long messages and measure in your own app with the [inspector](#docs/inspector).
