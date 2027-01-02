// Build-time checks. Only public package declarations and guide content enter the site.
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const groups = [
  ['Start here', 'ابدأ هنا', 'overview start chat vanilla hosts dom preview stream sdk readers'],
  ['Rendering', 'العرض', 'formats copy highlight styles icons diagram'],
  ['Host integration', 'تكامل التطبيق', 'extensions messages actions migrate'],
  ['API reference', 'مرجع الواجهات', 'core react data inspector'],
  ['Resources', 'الموارد', 'safety compatibility faq contribute'],
]
const slugs = groups.flatMap(group => group[2].split(' '))
const root = new URL('./', import.meta.url)
// Normalize file boundaries once for directive matching, previews and clipboard text.
// Keep Markdown whitespace inside the document, including hard-break spaces.
const read = path => readFileSync(new URL(path, root), 'utf8').replace(/\r\n?/g, '\n').trim()
const assert = (test, path) => { if (!test) throw Error('Invalid guide: ' + path) }

export function catalog() {
  const types = {}
  for (const name of ['core','react','data']) {
    const folder = '../node_modules/@markflowjs/' + name + '/'
    const pkg = JSON.parse(read(folder+'package.json'))
    assert(pkg.version === '0.3.0', name)
    for (const [key, entry] of Object.entries(pkg.exports)) {
      if (key === './theme.css') {
        assert(read('en/react.md').includes('@markflowjs/react/theme.css'), key)
        continue
      }
      types[name+key.slice(1)] = read(folder+entry.types)
    }
  }
  const samples = Object.fromEntries(readdirSync(new URL('samples/',root))
    .filter(file => /\.(jsx|mjs|mts|svelte|md|sh|css)$/.test(file))
    .map(file => [file,read('samples/'+file)]))
  const pages = {}
  for (const lang of ['en','ar']) {
    const files = readdirSync(new URL(lang+'/',root)).filter(f=>f.endsWith('.md'))
    assert(files.length === slugs.length,lang)
    pages[lang] = slugs.map(slug => {
      const body = read(lang+'/'+slug+'.md')
      const title = body.match(/^# (.+)/)?.[1]
      const sections = [...body.matchAll(/^## (.+) \{#([a-z-]+)\}$/gm)].map(([,label,id])=>({label,id}))
      assert(title && sections.length && new Set(sections.map(s=>s.id)).size === sections.length,slug)
      const refs = body.match(/\{\{.*?\}\}/g) ?? []
      for (const ref of refs) {
        const [kind,key] = ref.slice(2,-2).split(':')
        assert(body.split('\n').includes(ref) && (
          (kind === 'types' && Object.hasOwn(types,key)) ||
          (kind === 'sample' && Object.hasOwn(samples,key)) ||
          (kind === 'preview' && (key === 'hello' || Object.hasOwn(samples,key))) ||
          (kind === 'run' && key?.length > 0)
        ),slug+' '+ref)
      }
      if (lang === 'ar') {
        const original = pages.en.find(page=>page.slug===slug)
        assert(JSON.stringify(refs) === JSON.stringify(original.refs) &&
          sections.map(s=>s.id).join() === original.sections.map(s=>s.id).join(),slug)
      }
      return { slug, title, sections, refs, body }
    })
    const all = pages[lang].map(p=>p.body).join('\n')
    for (const name of Object.keys(types)) assert(all.includes('{{types:'+name+'}}'),name)
    for (const name of Object.keys(samples)) assert(all.includes('{{sample:'+name+'}}'),name)
    for (const [,slug,id] of all.matchAll(/\]\(#docs\/([a-z-]+)(?:\/([a-z-]+))?\)/g)) {
      const page = pages[lang].find(p=>p.slug===slug)
      assert(page && (!id || page.sections.some(s=>s.id===id)),slug+'/'+id)
    }
  }
  return { groups, pages, types, samples }
}

export function guidesPlugin() {
  return {
    name: 'markflow-guides',
    resolveId(id) { if (id === 'virtual:guides') return '\0'+id },
    load(id) {
      if (id !== '\0virtual:guides') return
      for (const dir of ['en','ar','samples']) {
        for (const file of readdirSync(new URL(dir+'/',root))) {
          this.addWatchFile(fileURLToPath(new URL(dir+'/'+file,root)))
        }
      }
      return 'export default '+JSON.stringify(catalog())
    },
  }
}
