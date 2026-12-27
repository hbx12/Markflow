import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { parseDocument } from '@markflow/core/commonmark'
import { Markflow } from '@markflow/react/basic'

const document = parseDocument('~~later~~')
console.log(renderToStaticMarkup(createElement(Markflow, { document, headless: true })))
