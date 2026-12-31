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
