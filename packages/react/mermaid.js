import { createElement as h, useEffect, useState } from 'react'

// Limit input to plain flowchart edges. No directives, actions, URLs or styling.
const endpoint = String.raw`[A-Za-z][A-Za-z0-9_]{0,31}(?:\[[\p{L}\p{M}\p{N} ._-]{1,80}\])?`
const edge = new RegExp(`^${endpoint} *--> *${endpoint}$`, 'u')
function supported(source) {
  if (typeof source !== "string" || source.length > 2048) return false
  const [header, ...lines] = source.trim().split(/[;\n]/).map(s => s.trim()).filter(Boolean)
  return /^(flowchart|graph) (LR|RL|TD|TB|BT)$/.test(header) &&
    lines.length > 0 && lines.length <= 24 && lines.every(line => edge.test(line))
}

// Fixed property names only. The host supplies colors, never Markdown.
function paletteStyle({surface, node, stroke, text, edge, arrow}) {
  const colors = [surface, node, stroke, text, edge, arrow]
  if (!colors.every(c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c))) return null
  return `background:${surface};--_ff:system-ui;--_fs:16px;--_sw:2px;` +
    `--_mb:${node};--_nb:${stroke};--_nt:${text};--_l:${edge};--_ah:${arrow}`
}

async function draw(source, render) {
  const svg = await render(source)
  if (typeof svg !== 'string' || svg.length > 500000) throw Error('Invalid SVG')
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
  if (doc.documentElement.tagName !== 'svg') throw Error('Expected SVG')
  for (const element of doc.querySelectorAll('*')) {
    if (!/^(svg|g|path|rect|text|tspan|polygon|circle)$/.test(element.tagName)) {
      throw new Error('Unsupported graphic')
    }
    for (const attr of [...element.attributes]) {
      if (!/^(xmlns|viewBox|width|height|x|y|dy|d|rx|ry|cx|cy|r|points|transform|fill|stroke|stroke-width|stroke-linecap|font-size|font-family|text-anchor|dominant-baseline)$/.test(attr.name) ||
          /url\s*\(|@|\\/i.test(attr.value)) element.removeAttribute(attr.name)
    }
  }
  return doc.documentElement
}

export function MermaidView({ render, className, source, children = source, waiting = children, palette, radius, zoomLabel }) {
  const [zoom, enlarge] = useState(false)
  const [result, setResult] = useState(null)
  const [failed, fail] = useState(null)
  const style = paletteStyle(palette ?? {})
  useEffect(() => {
    if (!supported(source)) return
    let current = true
    draw(source, render).then(svg => {
      if (current) setResult({ render, source, svg })
    }).catch(() => {
      if (current) setResult({ render, source, svg: null })
    })
    return () => { current = false }
  }, [source, render])
  if (!style || !supported(source)) return children
  if (result?.source !== source || result.render !== render) return waiting
  if (!result.svg) return children
  const svg = result.svg.cloneNode(true)
  svg.setAttribute('style', style)
  const corner = Number.isInteger(radius) && radius >= 0 && radius <= 16 ? radius : 8
  for (const rect of svg.querySelectorAll('rect')) rect.setAttribute('rx', String(corner))
  const image = new XMLSerializer().serializeToString(svg)
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(image)
  return failed === url ? children :
    h('button', { type:'button', className, onClick:()=>enlarge(!zoom),
      'aria-pressed':zoom, 'aria-label':zoomLabel, title:zoomLabel },
      h('img', { key:url, 'data-flowchart':'', src:url, alt:source, onError:()=>fail(url) }))
}
