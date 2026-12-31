// Run in a separate consumer. See docs/candidate.md for pinned dependencies.
import {createElement as h} from 'react'
import {renderToStaticMarkup as html} from 'react-dom/server'
import {createDocument, applyInput} from '@markflowjs/core'
import {Markflow} from '@markflowjs/react'
import {Streamdown} from 'streamdown'
import Markdown from 'react-markdown'
import MarkdownIt from 'markdown-it'
import {parser,parser_write,parser_end} from 'streaming-markdown'
import {build} from 'esbuild'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'

for (const name of ['core', 'react', 'react/basic', 'data', 'data/plots', 'data/layouts']) {
  const result = await build({
    stdin: {contents: 'export * from "@markflowjs/' + name + '"', resolveDir: process.cwd()},
    metafile: true, bundle: true, write: false, external: ['react', 'react-dom'], format: 'esm'
  })
  for (const file of Object.keys(result.metafile.inputs)) {
    assert.doesNotMatch(file.replaceAll('\\','/'), /node_modules\/(?:echarts|plotly.js-dist-min|mathjs|d3(?:-[^/]+)?|katex|shiki|mermaid|@mermaid-js)\//, name + ': ' + file)
  }
}

const source = '## مرحبا Tokyo\n\nUse **build** at `src/chat.tsx`.\n\n- one\n- اثنان\n\n'.repeat(6)
const id = {messageId:'demo',generation:1}
const md = new MarkdownIt()
const react = View => text => html(h(View,null,text))
const cases = {
  '@markflowjs/react': () => {
    let document = createDocument(id)
    return (_,text,last)=>{
      document = applyInput(document,{...id,kind:'append',text,seq:document.seq+1})
      if (last) document = applyInput(document,{...id,kind:'finish',seq:document.seq+1})
      return html(h(Markflow,{document}))
    }
  },
  streamdown:()=>react(Streamdown),
  'react-markdown':()=>react(Markdown),
  'markdown-it':()=>text=>md.render(text),
  'streaming-markdown':()=>{
    let out = ''
    const p = parser({data:null,add_token(){},end_token(){},set_attr(){},add_text(_,s){out+=s}})
    return (_,text,last)=>{
      parser_write(p,text)
      if (last) parser_end(p)
      return out
    }
  }
}
for (const [name,start] of Object.entries(cases)) {
  const built = await build({stdin:{contents:(name==='@markflowjs/react'?'export * from "@markflowjs/core";':'')+'export * from "'+name+'"',resolveDir:process.cwd()},
    bundle:true,minify:true,write:false,external:['react','react-dom'],format:'esm'})
  const bytes = built.outputFiles[0].contents
  for (const size of [9,72]) {
    const times = [], heaps = []
    for (let i=0;i<4;i++) {
      global.gc()
      const before = process.memoryUsage().heapUsed
      const send = start()
      let prefix='', output
      const time = performance.now()
      while (prefix.length < source.length) {
        const delta = source.slice(prefix.length,prefix.length+size)
        prefix += delta
        output = send(prefix,delta,prefix.length===source.length)
      }
      if (i) {
        times.push(performance.now()-time)
        heaps.push(process.memoryUsage().heapUsed-before)
      }
      assert(output.includes('Tokyo') && output.includes('اثنان'))
    }
    const median = values=>values.sort((a,b)=>a-b)[1]
    console.log(name,size,median(times).toFixed(1),median(heaps),bytes.length,gzipSync(bytes).length)
  }
}
