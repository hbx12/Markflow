import { guidesPlugin } from './docs/catalog.mjs'
import tailwindcss from '@tailwindcss/vite'

export default {
  base: './',
  plugins: [tailwindcss(), guidesPlugin()],
  build: { license: { fileName: 'THIRD_PARTY_LICENSES.md' } },
}
