export const previewText = (catalog,name) => name === 'hello' ? '## Hello Markflow\n\nمرحبًا **بالعالم**' : catalog.samples[name]
const langMap = { mjs:'js', mts:'ts', svelte:'svelte', jsx:'jsx', sh:'sh', md:'md', css:'css' }

export function expand(catalog,page) {
  const files = []
  const body = page.body.replace(/ \{#[a-z-]+\}$/gm,'').replace(/^\{\{(types|sample|run):(.+)\}\}$/gm,
    (_,kind,key) => {
      const type = kind==='types'
      const language = type ? 'ts' : kind==='run' ? 'sh' : langMap[key.split('.').pop()]
      const source = type ? catalog.types[key] : kind==='run' ? key : catalog.samples[key]
      files.push(type ? '@markflowjs/'+key+' · TypeScript' : kind==='run' ? 'Terminal' : key)
      return '~~~~'+language+'\n'+source+'\n~~~~'
    })
  let file = 0
  const markdown = body.replace(/^~~~~[a-z]+$/gm, fence=>'**'+files[file++]+'**\n\n'+fence).replace(/^\{\{preview:(.+)\}\}$/gm,(_,key)=>key==='hello' ? previewText(catalog,key) : '')
  const group = catalog.groups.findIndex(([, ,keys])=>keys.split(' ').includes(page.slug))
  return { ...page, group, files, body, markdown, index:markdown.toLowerCase() }
}
