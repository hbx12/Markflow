# Security

Markflow · npm 0.2.0 · source 0.3.0 · TypeScript and runnable examples · [Reference](index.md)

Treat generated text, URLs, tool output and restored data as untrusted until validated for their intended use. Parsing does not confer authorization.

## Rendering boundaries

The default renderer displays raw HTML as text and images as descriptions. It accepts HTTP, HTTPS, mailto and relative links with restrictions. Blocked links keep their labels. A protocol check does not establish destination trust. Apply an origin allowlist in your own application when required.

Use text nodes and explicit props. Never evaluate model code, inject HTML or import a module named by the response. Review [registry limits](extensions.md#contract) and impose host limits on total input size and rate.

## Separate authority

A model cannot choose an authenticated operation. Bind [actions](actions.md) to trusted host state. Store only redacted [snapshots](messages.md#snapshotmessage-and-archivedmessage). Never put secrets in client code, copied Markdown or diagnostics. Enforce permissions on the server even when controls are hidden.
