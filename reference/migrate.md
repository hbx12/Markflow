# Migration

Markflow · npm 0.2.0 · source 0.3.0 · TypeScript and runnable examples · [Reference](index.md)

Keep the original renderer installed until you have verified the new view. Test the same Markdown, sequence and clipboard expectations in both paths.

## Stage a switch

Save **Switch.jsx**. Pass your existing Streamdown or react-markdown component as Original, the full message as markdown and your host feature flag as enabled. For an existing configuration wrap Original to keep its plugins and options. This first step compares complete messages only.

**Switch.jsx**

~~~~jsx
import React from 'react'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import '@markflowjs/react/theme.css'

export function Switch({ markdown, enabled, Original }) {
  if (!enabled) return <Original>{markdown}</Original>
  return <Markflow document={parseDocument(markdown)} />
}
~~~~

Append only the new suffix. When your source emits the entire reply each time, use a snapshot to avoid duplication. [Test recovery](stream.md#recover-a-gap).

## Port behavior

- Replace children-based rendering with a Document. For streaming, maintain one generation and call [applyInput](core.md#applyinput) per event. Keep raw Markdown for replay and rollback.

- Map custom components to renderBlock or a registry. Unified plugins and Streamdown plugin props do not transfer automatically. Opt into [copy](copy.md) and [Shiki](highlight.md) separately.

- Check raw HTML, remote images, unfinished fences, Arabic selection and cancelled replies. See [the shared stream](https://hbx12.github.io/Markflow/#compare) for a visual comparison. It uses Streamdown 2.8.4 with @streamdown/code 2.0.2 and default controls.

## Roll back

Stop delivery, cancel the active generation, switch enabled off and give the original component the last source. Reapply its security policy. Remove unused imports or dependencies only after reviewing both paths.
