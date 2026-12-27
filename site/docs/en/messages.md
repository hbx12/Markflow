# Sources & history

Use `@markflowjs/react/message` for trusted message envelopes. The host defines IDs and supplies public display data. Treat each Markdown part as untrusted.

## MessageView {#live}

Pass message and optional channels with matching messageId and generation. Ordered parts use distinct nonblank IDs. Text parts parse separately. sourceId, callId and surfaceId resolve through sources, tools and surfaces maps. Missing, malformed or stale lookups produce unavailable text.

Use renderSource and renderTool to customize live output. Each receives public data and the default React node. Returning null or undefined uses the default. Source URLs must be HTTP or HTTPS without embedded credentials. Tool states are pending, running, complete, error and cancelled. Only public summaries belong here.

## snapshotMessage and ArchivedMessage {#history}

snapshotMessage projects a message and optional channels into display parts. Invalid envelope, generation or duplicate part IDs throw TypeError. Redact Markdown and summaries before saving. Pass only a trusted snapshot to ArchivedMessage. The archive has no action callbacks, live registries or tool execution. Diagrams use textual relationships.

Save **archive.mjs** and run `node archive.mjs`. Expect true true for a live citation and a recorded tool state.

{{sample:archive.mjs}}

## TypeScript {#types}

{{types:react/message}}
