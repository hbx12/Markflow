# Inspector

Import `createInspector` from `@markflowjs/core/inspector`. It takes no arguments. Each instance holds a local rolling history without message text, IDs, URLs or telemetry.

## Trace one event {#trace}

Save **inspect.mjs** and run `node inspect.mjs`. Expect applied then 0.

{{sample:inspect.mjs}}

## Read the measurements {#measure}

Use the inspector's applyInput in place of [Core applyInput](#docs/core/apply). It records applied, ignored, blocked or error and rethrows input errors. elapsedMs covers the synchronous call with performance.now(), rounded to hundredths and capped at 60,000 ms. React commits, network and paint are outside this interval.

events() returns a frozen snapshot of up to 16 events with at most 20 block states each and an omitted count. exportJSON() serializes the history. clear() empties it without changing the current document.

## TypeScript {#types}

{{types:core/inspector}}
