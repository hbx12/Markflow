# @markflowjs/react

Install in your application with React 18.3.1 or 19:

```sh
npm install @markflowjs/core @markflowjs/react
```

Alternatively, run npm through npx. Markflow has no CLI.

```sh
npx npm@latest install @markflowjs/core @markflowjs/react
```

[Upgrade an existing app](https://hbx12.github.io/Markflow/#docs/start/upgrade).

## Optional icons

```jsx
import { Camera, createIconRenderer } from '@markflowjs/react/icons'

const renderIcon = createIconRenderer([Camera])
// Pass renderIcon={renderIcon} to Markflow. Use :icon[camera, Photo]: or "icon":"camera" on a diagram node.
```

[Browse the collection](https://hbx12.github.io/Markflow/#docs/icons). Keep the bundled LUCIDE-LICENSE (Lucide ISC and Feather MIT) with redistributed graphics.

## Rendering

Try Preview.jsx with @markflowjs/react/technical, /math and /mermaid. Supply trusted engines and retain source on failed loads. Use cancelView="markdown" to keep reading on cancellation.

Use React ^18.3.1 or ^19 with Core exactly 0.3.0. Import the optional stylesheet once in the host.

```jsx
import React from 'react'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import '@markflowjs/react/theme.css'

export function Reply({ text }) {
  return <Markflow document={parseDocument(text)} codeHeader copy />
}
```

For streaming, pass the current document after each event. Headless omits the wrapper and copy controls. The separate highlight entry requires the optional Shiki peer. Use createHighlight from @markflowjs/react/highlight as renderBlock to color supported open and completed top-level fences. Unknown languages keep plain text. Set codeHeader to false to hide the language label.

## Presentation and diagrams

The stylesheet is optional. Set `--markflow-radius`, `--markflow-text`, `--markflow-accent`, `--markflow-panel`, `--markflow-border`, `--markflow-focus`, `--markflow-code`, `--markflow-code-panel`, `--markflow-font` and `--markflow-mono` on a parent. Headless omits the code header. Supply your own horizontal overflow for `[data-markflow-table]` without the stylesheet.

For a D2 diagram use `steps={false}` for static instructions or pass a StepOptions object with locale, labels, progress and renderIcon. Reduced motion leaves manual navigation available. Use renderBlock to own the entire view. The basic entry omits semantic diagrams.

## Register and replace extensions

Use createExtensions from the extensions entry. Keep the returned registry after each change and spread its props into Markflow. Validate payloads before rendering. Only register trusted host components.

## Host messages and history

Use MessageView with host channels from the message entry. Save only redacted display data with snapshotMessage and render trusted snapshots with ArchivedMessage. Authorize actions on the server. Markdown cannot grant permissions.

[API and examples](https://github.com/hbx12/Markflow/blob/main/reference/react.md) · [Repository](https://github.com/hbx12/Markflow) · [Security](https://github.com/hbx12/Markflow/blob/main/SECURITY.md)
