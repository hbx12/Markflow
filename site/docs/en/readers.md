# Display adapters and replay

**Local candidate only.** Start in the [archive app](#docs/preview/pack). The optional `@markflowjs/core/adapters` entry imports no SDK or renderer. Install the readers below to run all fixtures. In production load just the relevant package on the server or via a host-controlled dynamic import. No provider, key, fetch or tool execution is required.

## Install readers {#install}

{{sample:readers.sh}}

Treat decoded events as untrusted. Bound transport bytes and event rate before parsing. Assign each connection its own adapter, capture its identity in the host and discard old connections. Store validated display snapshots, never streams, callbacks or credentials. These narrow projections are not general protocol clients.

## AI SDK 7.1.20 {#assistant}

Run `node resume.mjs`. readUIMessageStream resumes from its previous message. assistantParts replaces a cumulative prefix rather than appending history. Even with the final snapshot delivered twice, expect four parts in order: Gate, tool ID, source ID and bold B4 Markdown. No tool payload or source URL crosses into the view.

{{sample:resume.mjs}}

Use positive increasing host sequence numbers and the captured generation. The same ID must retain the existing text prefix. Corrections need a new generation. Limits are 256 input parts, 262144 UTF-16 text units and 128 ASCII ID characters. Unknown parts are omitted. Close on finish or abort. Transport checkpoints and deduplication of raw deltas belong to the host. See the [published text starter](#docs/sdk).

## Replay without actions {#restore}

Save **restore.mjs** next to resume.mjs. Run `node restore.mjs`. Expect the same parts followed by four true values. Only resolve IDs in host-authorized maps for this message and generation. In a real app persist the validated snapshot once and import only ArchivedMessage on replay. Importing the fixture here creates the synthetic message for this test.

{{sample:restore.mjs}}

## Cards and surfaces {#cards}

Run `node surfaces.mjs`. Expect B4, Waiting, A1 B4, null, B4 and Unsupported on successive lines. Insert results with textContent or a trusted text binding.

{{sample:surfaces.mjs}}

- **json-render 0.24.0** uses createSpecStreamCompiler on reconstructed operations. One Text card supports add and a literal text replacement only. Unknown paths and unfinished lines keep the last display. Close discards the tail. Buffer plus incoming chunk over 16384 characters closes the adapter.
- **A2UI v0.9.1** uses A2uiMessageSchema from @a2ui/web_core 0.19.1. One host-selected surface accepts one root Text component, a literal or /label binding and string updates. Delete is terminal. The catalog ID is compared locally. There is no remote catalog loading. Handle schema exceptions before updating.
- **OpenUI lang-core 1.4.2** accepts one complete newline-terminated root Text literal. The parser must agree with the literal. Unknown, incomplete or dynamic input returns null. No expressions run. Labels and statements are bounded to 2048 UTF-16 units.

## AG-UI 1.0 {#runs}

Run `node run.mjs` with @ag-ui/core 1.0.9. Expect Gate lookup finished true. Bind the origin to the actual connection, never infer it from text events. The EventSchema fixture covers one run, one assistant text message up to 262144 UTF-16 units and one optional tool ID. Repeated finish and older connection events leave the view unchanged. Stop on gaps or errors in the host, call close and restart with a fresh run. No tool arguments or state patches are applied.

{{sample:run.mjs}}

## Instructions for a model {#prompt}

Give the model only the approved subset. For the [gate add-on](#docs/extensions/addon), a suitable instruction is “Respond in Markdown. Use a component fence only for airport.gate version 1 with one gate string such as B4. If uncertain, return plain text. Never provide executable code as UI, tool results or permissions.” Validate every response in the host. A prompt does not grant access.

## Types {#types}

{{types:core/adapters}}
