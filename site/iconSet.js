// The gallery and the playground's explicit opt-in are the only full-catalog consumers.
import * as library from '@markflowjs/react/icons'

export const { createIconRenderer, ...glyphs } = library
export const renderIcon = createIconRenderer(Object.values(glyphs))
