import React from 'react'
import { Markflow } from '@markflowjs/react'

export function Heading({ document }) {
  return <Markflow document={document} headless
    renderBlock={(block, view) =>
      block.kind === 'heading' ? <header>{view()}</header> : view()
    }
    renderText={(value, raw, view) => value === 'B4'
      ? <mark>{value}</mark> : view()}
  />
}
