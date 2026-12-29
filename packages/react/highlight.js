import { cloneElement, createElement as h, useEffect, useMemo, useRef, useState } from 'react'

// Static import paths only. A fence cannot request arbitrary modules.
const loaders = new Map([
  ['javascript', () => import('shiki/langs/javascript.mjs')],
  ['jsx', () => import('shiki/langs/jsx.mjs')],
  ['typescript', () => import('shiki/langs/typescript.mjs')],
  ['tsx', () => import('shiki/langs/tsx.mjs')],
  ['json', () => import('shiki/langs/json.mjs')],
  ['shellscript', () => import('shiki/langs/shellscript.mjs')],
  ['python', () => import('shiki/langs/python.mjs')],
])
const aliases = new Map([['js','javascript'], ['ts','typescript'], ['py','python'],
  ['bash','shellscript'], ['sh','shellscript']])
let engine
const grammars = new Map()

async function prepare(lang) {
  engine ??= Promise.all([import('shiki/core'), import('shiki/engine/javascript')])
    .then(([core, regex]) => core.createHighlighterCore({
      engine: regex.createJavaScriptRegexEngine(),
      themes: [import('shiki/themes/github-dark.mjs'), import('shiki/themes/github-light.mjs')],
      langs: [],
    }))
  const highlighter = await engine
  if (!grammars.has(lang)) grammars.set(lang, highlighter.loadLanguage(loaders.get(lang)()))
  await grammars.get(lang)
  return highlighter
}

function tokenize(highlighter, text, lang, theme) {
  // Shiki returns lines without their separators. Only normalize its input.
  const breaks = text.match(/\r\n?|\n/g) ?? []
  const input = text.replace(/\r\n?/g, '\n')
  const { tokens } = highlighter.codeToTokens(input, { lang, theme: 'github-' + theme })
  const lines = input.split('\n')
  if (tokens.length !== lines.length ||
      tokens.some((line, i) => line.map(t => t.content).join('') !== lines[i])) return null
  return tokens.map((line, i) => [
    i ? breaks[i - 1] : '',
    line.map(({ content, color }, key) => h('span', { key, style: { color } }, content)),
  ])
}

// Only loading is asynchronous. Once warm, tokenize the current bounded value
// in the same render so appends cannot commit stale spans or a plain frame.
function Code({ code, text, lang, theme }) {
  const ref = useRef(null)
  const [loaded, setLoaded] = useState(null)
  useEffect(() => {
    const node = ref.current
    const owner = node.ownerDocument
    let active = true
    let highlighter
    function unwatch() { owner.removeEventListener('selectionchange', apply) }
    function apply() {
      if (!active || ref.current !== node) return
      const selection = owner.getSelection()
      if (selection && !selection.isCollapsed && selection.containsNode(node, true)) {
        owner.addEventListener('selectionchange', apply)
        return
      }
      unwatch()
      setLoaded({ lang, highlighter })
    }
    prepare(lang).then(result => {
      highlighter = result
      apply()
    }).catch(() => {}) // Keep literal text when a grammar cannot load.
    return () => { active = false; unwatch() }
  }, [lang])
  const children = useMemo(() => {
    if (loaded?.lang !== lang) return text
    try {
      return tokenize(loaded.highlighter, text, lang, theme) ?? text
    } catch {
      return text
    }
  }, [loaded, text, lang, theme])
  return cloneElement(code, { ref }, children)
}

export function createHighlight({ theme = 'light' } = {}) {
  return (block, defaultView) => {
    const view = defaultView()
    const { data, state } = block
    if (data.type !== 'code' || (state !== 'open' && state !== 'ready') ||
        typeof data.value !== 'string' || typeof data.lang !== 'string' || view?.type !== 'pre' ||
        view.props.children?.type !== 'code' || data.value.length > 16384) return view
    const name = data.lang.toLowerCase()
    const lang = aliases.get(name) ?? name
    if (!loaders.has(lang)) return view
    return cloneElement(view, null, h(Code, {
      code: view.props.children, text: data.value, lang, theme,
    }))
  }
}
