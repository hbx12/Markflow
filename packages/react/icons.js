import { builtinGraphic } from './semantic.js'
export * from './glyphs.js'

// Only the host selects graphics. Messages provide lookup keys, never SVG attributes.
export function createIconRenderer(glyphs) {
  const selected = new Map(glyphs.map(glyph => [glyph.name, glyph.render]))
  return ({ name }) => builtinGraphic(name) ?? selected.get(name)?.()
}
