// Run from a trusted checkout after installing the site from this revision.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { catalog } from './catalog.mjs'
import { experiments } from '../experiments.js'
import { expand } from './expand.mjs'

const root = new URL('../../', import.meta.url)
const destination = new URL('reference/', root)
const read = url => readFileSync(url, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
const check = process.argv[2] === '--check'
assert(process.argv.length === 2 || (check && process.argv.length === 3))
const source = catalog()
const pages = source.pages.en.map(page => expand(source, page))
const demos = experiments(en=>en)
for (const guides of Object.values(source.pages)) {
  for (const {guide,id} of demos) {
    const [slug,section] = guide.split('/')
    const target = guides.find(p=>p.slug===slug)
    assert(target && (!section || target.sections.some(s=>s.id===section)), guide)
    assert(guides.some(p=>p.body.includes('](#experiments/'+id+')')), id)
  }
  for (const {body} of guides) {
    for (const [,id] of body.matchAll(/\]\(#experiments\/([a-z-]+)\)/g)) assert(demos.some(d=>d.id===id),id)
  }
}
const files = new Map()
const heading = label => label.toLowerCase().replace(/[^a-z0-9 -]/g, '').replaceAll(' ', '-')
const version = '0.3.0'
const stamp = 'Markflow · npm 0.2.0 · source ' + version + ' · TypeScript and runnable examples'
const code = text => '`' + text + '`'
const link = page => '[' + page.title + '](' + page.slug + '.md)'

function localLinks(markdown) {
  return markdown.replace(/\]\(#docs\/([a-z-]+)(?:\/([a-z-]+))?\)/g, (_,slug,id)=>{
    const page = pages.find(p=>p.slug===slug)
    const section = page.sections.find(s=>s.id===id)
    assert(page && (!id || section), slug)
    return '](' + slug + '.md' + (section ? '#' + heading(section.label) : '') + ')'
  }).replace(/\[([^\]]+)\]\(#(experiments(?:\/[a-z-]+)?|play|compare)\)/g,
    (_,label,route)=>'['+label+'](https://hbx12.github.io/Markflow/#'+route+')')
}

for (const page of pages) {
  const content = localLinks(page.markdown).replace(/^# .*$/m, title=>
    title+'\n\n'+stamp+' · [Reference](index.md)')
  files.set(page.slug+'.md', content+'\n')
}

// Refuse stale npm copies. Check the runtime namespace against the declarations
// for every ESM entry, and inventory the optional stylesheet separately.
const inventory = []
let count = 0
for (const name of ['core','data','react']) {
  const pkg = new URL('packages/'+name+'/',root)
  const installed = new URL('../node_modules/@markflowjs/'+name+'/',import.meta.url)
  const manifest = JSON.parse(read(new URL('package.json',pkg)))
  assert.equal(manifest.version,version)
  assert.equal(manifest.name,'@markflowjs/'+name)
  assert.deepEqual(JSON.parse(read(new URL('package.json',installed))).exports,manifest.exports)
  for (const [suffix,entry] of Object.entries(manifest.exports).sort(([a],[b])=>a<b?-1:1)) {
    const key = name+suffix.slice(1)
    const specifier = '@markflowjs/'+key
    const path = typeof entry==='string' ? entry : entry.import
    assert.equal(read(new URL(path,pkg)),read(new URL(path,installed)),specifier)
    if (typeof entry==='string') {
      assert.equal(key,'react/theme.css')
      const css = read(new URL(path,pkg))
      const tokens = [...new Set(css.match(/--markflow-[a-z-]+/g))].sort()
      for (const token of tokens) assert(files.get('styles.md').includes(token),token)
      inventory.push('- '+code(specifier)+' · [Optional stylesheet](styles.md) · '+tokens.map(code).join(', '))
      continue
    }
    const types = read(new URL(entry.types,pkg)).trim()
    assert.equal(types,source.types[key],specifier)
    const owners = pages.filter(p=>p.refs.includes('{{types:'+key+'}}'))
    assert.equal(owners.length,1,specifier)
    assert(files.get(owners[0].slug+'.md').includes(types))
    const symbols = [...types.matchAll(/^export (function|type|interface) (\w+)/gm)]
    const names = kind => [...new Set(symbols.filter(m=>(m[1]==='function')===kind).map(m=>m[2]))].sort()
    const runtime = Object.keys(await import(specifier)).sort()
    const glyphs = []
    if (key === 'react/icons') {
      for (const file of ['glyphs.js','glyphs.d.ts']) {
        assert.equal(read(new URL(file,pkg)), read(new URL(file,installed)), file)
      }
      for (const [,symbol] of read(new URL('glyphs.d.ts',pkg)).matchAll(/^export const (\w+): IconGlyph$/gm)) glyphs.push(symbol)
      assert.equal(glyphs.length,1456)
    }
    assert.deepEqual(runtime,[...names(true),...glyphs].sort(),specifier)
    count += runtime.length
    inventory.push('- '+code(specifier)+' · '+link(owners[0])+' · '+names(true).map(code).join(', ') + (glyphs.length ? ' and '+glyphs.length+' named glyphs' : '')+
      (names(false).length?' · Types '+names(false).map(code).join(', '):''))
  }
}

const index = [
  '# Markflow developer reference', stamp,
  'Generated from the bilingual site catalog. Check that answers from Context7 library /hbx12/markflow match the installed version. For the React starter visit https://hbx12.github.io/Markflow/#docs/start.',
  '## Questions to check before writing code',
  '- Which install path applies? [React](start.md) needs matching Core. [Vanilla](vanilla.md) uses Core and Data. [Vue and Svelte](hosts.md) can use host text bindings. See also [formatted DOM](dom.md) and [reader fixtures](readers.md).',
  '- Does the transport send cumulative text? Use a snapshot. Append deltas only. Verify '+code('gap 1')+' then '+code('finished Gate B4')+' in [Streaming](stream.md).',
  '- Who controls presentation? [Host CSS](styles.md) and [React callbacks](react.md) control output. Check [copy](copy.md), [Shiki](highlight.md) and the [step player](diagram.md) separately.',
  '- Who can act? Only the [host](actions.md). Check [validated extensions](extensions.md) and [display-only history](messages.md) before connecting untrusted input.',
  '- Is the denominator zero? Check [Data](data.md) status before reading a decimal. Expect 75.00 for 300 divided by 4.',
  '## Source imports', '[0.2.0 setup and feature map](preview.md). Match the Core peer exactly. [Optional icons](icons.md) require 0.3.0 source.', inventory.join('\n')
]
source.groups.forEach(([title],i)=>index.push('## '+title,pages.filter(p=>p.group===i).map(p=>'- '+link(p)).join('\n')))
files.set('index.md',index.join('\n\n')+'\n')

for (const [name,text] of files) {
  assert(!/\{\{(?:types|run|sample|preview):|\{#[a-z-]+\}|\]\(#/.test(text),name)
  // Markdown fixtures inside expanded code samples are not navigation links.
  const prose = text.replace(/^~~~~[a-z]+\n[\s\S]*?^~~~~$/gm,'')
  for (const [,target] of prose.matchAll(/\]\(([^)]+)\)/g)) {
    if (target.startsWith('https://hbx12.github.io/Markflow/#')) continue
    if (['https://developercertificate.org/','https://www.apache.org/licenses/LICENSE-2.0'].includes(target)) continue
    const [path,id] = target.split('#')
    assert(files.has(path),name+' → '+target)
    if (id) assert([...files.get(path).matchAll(/^## (.+)$/gm)].some(m=>heading(m[1])===id),target)
  }
}
if (!check) mkdirSync(destination,{recursive:true})
for (const [name,text] of files) {
  const url = new URL(name,destination)
  if (check) assert(read(url)===text,'Regenerate '+name)
  else writeFileSync(url,text,{flag:'w'})
}
assert.deepEqual(readdirSync(destination).sort(),[...files.keys()].sort())
console.log(files.size,'reference files,',inventory.length,'public paths,',count,'runtime exports by entry')
