import React from 'react'
import { Streamdown } from 'streamdown'
import { code } from '@streamdown/code'
import './streamdown.css'

const plugins = { code }
// Pasted content must not create network requests or active HTML.
const local = {
  skipHtml: true, rehypePlugins: [],
  components: { img: ({ alt }) => <span>{alt}</span>, a: ({ children }) => <span>{children}</span> },
}
export default function Compare({ text, playing, custom, color = true }) {
  return <Streamdown mode="streaming" plugins={color ? plugins : undefined} {...(custom ? local : {})} isAnimating={playing}>{text}</Streamdown>
}
