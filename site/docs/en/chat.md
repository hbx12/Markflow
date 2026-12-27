# Build a mini chat

Use the [starter app](#docs/start). This exercise simulates an assistant locally with a fixed flight reply. No inference runs and the question stays in your browser.

## Design the lifecycle {#lifecycle}

Keep the current run in a ref so timer callbacks can reject obsolete work. Give every attempt a fresh generation, render the document from each append, then finish exactly once. Save only completed replies as display snapshots.

## Wire the client {#client}

Replace the contents of **main.jsx** with this file and run `npx vite`. The example uses a single active reply. A production transport also needs an abort signal and server-side authorization.

{{sample:chat.jsx}}

## Try all four paths {#exercise}

1. Press **Send**. Watch the bold marker close around B4. The status changes from streaming to finished.

2. Send again. The completed reply moves to History. Press **Cancel** before the next reply finishes. Its prefix stays readable as literal source and stops growing.

3. **Retry** starts a new generation for the same question. Old timers cannot append to it.

4. Send `/fail` to trigger a deterministic failure. Retry repeats that failure. Edit the question and press Send to recover. Reloading clears this in-memory history.

## Replace the timer {#transport}

Forward deltas as append events or use snapshots for cumulative messages. Cancel both the document and the transport on interruption. Keep tool results on [separate host channels](#docs/messages).
