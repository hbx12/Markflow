# Extension registry

`createExtensions()` from `@markflowjs/react/extensions` returns an empty immutable registry. Keep the returned value after each add or replace. Spread registry.props into Markflow to install renderBlock and renderIcon.

## Register and replace {#register}

Save **registry.mjs** and run `node registry.mjs`. Expect true true. The replacement changes the gate element from bold to emphasis while retaining the original validator.

{{sample:registry.mjs}}

For an icon replacement, call replace with the same kind, id, version and source plus a new render function. Keep the returned registry. [Try an unregistered version](#experiments/registry).

## Contract {#contract}

Use namespace.name for a component and namespace:name for an icon. Each segment begins with a lowercase ASCII letter followed by ASCII letters, digits, underscores or hyphens. The full ID is at most 64 characters. Supply a positive safe integer version, nonblank source and render function. Components require parse to return a validated object or null.

Malformed registrations throw TypeError. Duplicate add, missing replacement and version mismatch throw Error. A stable top-level component fence accepts exactly component, version and object props with no metadata and at most 8,192 UTF-16 units in the body. Unknown entries or failing parsers retain code. Never spread model props into React. A client error boundary cannot catch server rendering errors or asynchronous handlers.

## TypeScript {#types}

{{types:react/extensions}}

## Host aliases {#aliases}

In the candidate, pass `iconAliases({shield:['protection','درع']}, registry.props.renderIcon)` from the same entry to renderIcon. Canonical names and aliases must be unique. The host controls the group and keeps the accessible label.

Inspect registry.capabilities for immutable ID, kind and version entries. Share only approved descriptors with a model. The list does not authorize tools or include callbacks.

## Session scope {#scope}

For candidate builds call `registry.scope({allow:['trip.gate','trip:plane'],aliases:{'trip:plane':['طائرة']},locale:'ar',dir:'rtl',onAction})`. Spread scope.props on Markflow or compose via `technical({next:scope.props.renderBlock})` and pass the scoped renderIcon separately. Keep the scope stable per session. Only registered IDs may be allowed.

Factories get optional host context as a second argument. Invoke `context?.request?.(value)` only from an explicit user gesture. The host receives the component ID and value and must authorize both. Call `scope.revoke()` before replacing the props or unmounting. It blocks future requests from stale callbacks without undoing existing work. Cancel pending operations separately. Re-render with a new scope and history true for literal component fences. Use ArchivedMessage for stored envelopes. This is a trusted factory contract, not a sandbox.

## One reply only {#reply}

In the [archive app](#docs/preview), save **scope.mjs** and run `node scope.mjs`. Expect four true values. Register a validated ranking card and trophy, then change just the trophy in one reply by using local instead of base. Both aliases select the same icon. A duplicate alias throws. A missing registration retains the original label or component fence. If an optional icon import fails, keep the previous registry and do not grant the missing capability. Archive the source, never live callbacks. This SSR example disposes immediately. In the browser revoke on session teardown.

{{sample:scope.mjs}}

To change only table headers, prefer host CSS such as `.reply [data-markflow-table] th { text-align: start }`. For different header markup handle the entire table in renderBlock and delegate other blocks to view(). There is no dedicated header slot. A custom table owns its copy and overflow controls. For block-specific composition see [technical slots](#docs/formats/notes).

## Local add-on {#addon}

In the [archive app](#docs/preview) save both files and run `node addon.mjs`. Expect true true true for the registered gate, version mismatch and removal. This separate host module uses the public registry. It demonstrates a local integration, not an external contributor test. See [model instructions](#docs/readers/prompt).

{{sample:gate-addon.mjs}}

{{sample:addon.mjs}}
