# Host actions

An action is a decision by the host. Markdown can describe a booking but cannot confirm it. Even a fenced action request stays text or code.

## Require an explicit gesture {#confirm}

[Try local review](#experiments/action). Enter a synthetic alias and select 6B. Request, reject and retry. Only approval moves 2C to 6B. Undo restores 2C locally. A real reversal requires its own authorized operation.

Save **Receipt.jsx**. Supply document, a host-owned allowed boolean and an onConfirm promise-returning callback. Use a new React key per request. With allowed false there is no button. A rejected promise shows Retry and a successful one disables further submissions. This is application code.

{{sample:Receipt.jsx}}

## Validate beyond the UI {#validate}

Validate the authenticated user, allowed operation, current revision and input schema on the server at execution time. Bind retries to an idempotency key. Disable pending submissions, abort when possible and discard stale completions. A cancelled request may already have changed server state. Reconcile before retrying.

Store a public receipt as a surface summary in [history](#docs/messages/history). Never restore the original handler from Markdown or an archive.
