# AI SDK

[Try the candidate readers and replay](#docs/readers) for ordered text, tool and source parts. This page starts with the published 0.1.0 text path.

The AI SDK returns cumulative UI messages. Replace the previous view after every update. This example uses the real **ai 7.1.20** reader and a local stream of decoded UI chunks.

## Add the reader {#install}

In the [starter app](#docs/start) install the SDK separately. Markflow has no provider dependency.

{{run:npm install --save-exact ai@7.1.20}}

## Read one assistant reply {#reader}

Save **sdk.mjs** and run `node sdk.mjs`. The fixture ends with a finish event and a clean close. In React, publish doc to state after each update.

{{sample:sdk.mjs}}

Expect `finished Gate **B4** مرحبًا` once. The stars remain in the source and become bold when rendered.

## Transport boundary {#boundary}

The sample joins text parts only. With a real source, intercept abort and finish before the reader, cancel on abnormal closure, ignore later frames, and abort the underlying request. Do not treat an arbitrary EOF as success. Preserve part boundaries with [MessageView](#docs/messages) when text is interleaved with citations or tools. Resolve IDs through trusted host maps.

This path does not implement HTTP framing, approvals, reasoning streams or provider-specific metadata. Never put a provider key in browser code.

## Candidate text adapter {#snapshot}

With candidate Core, import `assistantSnapshot` and replace the text extraction and update inside the loop with `doc = assistantSnapshot(doc, id.generation, message)`. Capture the generation at request start. A mismatched generation, ID, role, cancelled document or missing text leaves the document unchanged. Tool parts never grant permissions. Retain finish and cancel handling in your host.
