import { createHighlight } from '@markflow/react/highlight'
import { createDocument, applyInput } from '@markflow/core'
import { readDiagram } from '@markflow/core/semantic'
import { createInspector } from '@markflow/core/inspector'
import { ratioOfSums } from '@markflow/data'
import { Markflow } from '@markflow/react'
import { createExtensions } from '@markflow/react/extensions'
import { snapshotMessage } from '@markflow/react/message'
import { createElement } from 'react'

const id = { messageId: 'typed', generation: 1 }
const inspector = createInspector()
const doc = inspector.applyInput(createDocument(id), { ...id, seq: 1, kind: 'append', text: 'مرحبا' })
const document = applyInput(doc, { ...id, seq: 2, kind: 'finish' })
readDiagram(document.blocks[0])
ratioOfSums([{ id: 'one', a: 1, b: 2 }], 'a', 'b')
createElement(Markflow, { document, ...createExtensions().props, renderBlock: createHighlight({ theme: 'dark' }),
  copy: { locale: 'ar', table: false, labels: { code: 'نسخ' },
    renderIcon: (kind, copied) => copied ? '✓' : kind,
    writeText: async (text, kind) => { console.log(kind, text.length) } } })
snapshotMessage({ ...id, parts: [] }, id)

import * as common from '@markflow/core/commonmark'
import { Markflow as Basic } from '@markflow/react/basic'
const light = common.applyInput(common.createDocument(id), { ...id, seq: 1, kind: 'finish' })
createElement(Basic, { document: light })
