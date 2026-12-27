import { createElement as h, useEffect, useRef, useState } from 'react'

// Project geometry on a 24-unit grid. Drawn for Markflow with AI assistance.
const paths = new Map([
  ['shield', 'M12 2.5 Q17 5 20.5 5.5 V10 Q20.5 17 12 21.5 Q3.5 17 3.5 10 V5.5 Q7 5 12 2.5 Z M8 11.5 L11 14.5 16 9'],
  ['cpu', 'M6 6 H18 V18 H6 Z M10 10 H14 V14 H10 Z M9 3 V6 M15 3 V6 M9 18 V21 M15 18 V21 M3 9 H6 M3 15 H6 M18 9 H21 M18 15 H21'],
  ['database', 'M4 6 C4 2 20 2 20 6 S4 10 4 6 V18 C4 22 20 22 20 18 V6 M4 12 C4 16 20 16 20 12'],
  ['server', 'M5 4 H19 Q21 4 21 6 V18 Q21 20 19 20 H5 Q3 20 3 18 V6 Q3 4 5 4 Z M3 12 H21 M7 8 H8 M7 16 H8 M13 8 H17 M13 16 H17'],
  ['globe', 'M12 2.5 A9.5 9.5 0 1 1 12 21.5 A9.5 9.5 0 1 1 12 2.5 Z M12 2.5 C6 7 6 17 12 21.5 C18 17 18 7 12 2.5 M3.5 8.5 Q12 11 20.5 8.5 M3.5 15.5 Q12 13 20.5 15.5'],
])

export function builtinGraphic(name) {
  const path = paths.get(name)
  return path && h('svg', { viewBox: '0 0 24 24', width: '1em', height: '1em',
    fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinejoin: 'round', strokeLinecap: 'round' }, h('path', { d: path }))
}

export function iconView(icon, renderIcon) {
  const { name, label, decorative, tone } = icon
  const graphic = renderIcon === undefined ? builtinGraphic(name) : renderIcon?.(icon)
  if (!graphic) return decorative ? null : h('bdi', null, label)
  return h('span', { 'data-tone': tone, ...(decorative
    ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label }) }, graphic)
}

export function diagramView(graph, renderDiagram, renderIcon, step, controls, root) {
  const { title, nodes, edges, direction } = graph
  const labels = new Map(nodes.map(({ id, label }) =>
    [id, nodes.some(n => n.id !== id && n.label === label) ? label + ' (' + id + ')' : label]))
  const name = id => h('bdi', null, labels.get(id))
  function arrow(both, vertical = false) {
    return h('bdi', { role: 'img', 'aria-label': both ? 'both ways' : 'to', dir: 'ltr' },
      vertical ? (both ? ' ↕ ' : ' ↓ ') : (both ? ' ↔ ' : ' → '))
  }
  const text = h('div', { dir: 'ltr' },
    h('ul', null, nodes.map(n => h('li', { key: n.id }, name(n.id)))),
    h('ul', null, edges.map(({ from, to, bidirectional }, i) =>
      h('li', { key: i }, name(from), arrow(bidirectional), name(to)))))
  const lookup = new Map(nodes.map(n => [n.id, n]))
  function box(id) {
    const icon = lookup.get(id).icon
    return h('span', { 'data-focused': step?.focus.includes(id) || undefined }, icon && iconView({ name: icon, label: labels.get(id), decorative: true }, renderIcon),
      name(id))
  }
  const isolated = nodes.filter(n => !edges.some(e => e.from === n.id || e.to === n.id))
  const vertical = direction === 'vertical'
  const visual = renderDiagram === undefined
    ? h('div', { 'data-diagram': direction, dir: 'ltr' },
      edges.map(({ from, to, bidirectional }, i) => h('div', { key: i },
        box(from), arrow(bidirectional, vertical), box(to))),
      isolated.map(n => h('div', { key: n.id }, box(n.id))))
    : renderDiagram?.(graph, step)
  return h('figure', { dir: 'auto', ref: root }, h('figcaption', null, title),
    visual || text, visual && controls ? controls : graph.steps && h('ol', null,
      graph.steps.map(item => h('li', { key: item.id, dir: 'auto' }, item.text, ' ',
        item.focus.map(id => h('bdi', { key: id }, ' ', labels.get(id)))))))
}

const stepLabels = {
  en: { previous: 'Previous', play: 'Play', pause: 'Pause', next: 'Next', restart: 'Restart',
    group: 'Diagram steps', manual: 'Use Previous and Next for manual playback.' },
  ar: { previous: 'السابق', play: 'تشغيل', pause: 'إيقاف مؤقت', next: 'التالي', restart: 'العودة للبداية',
    group: 'خطوات المخطط', manual: 'استخدم السابق والتالي للتنقل يدويًا.' },
}
const symbols = {
  previous: 'M15 5 8 12l7 7', next: 'M9 5l7 7-7 7',
  play: 'M7 4.5 19 12 7 19.5Z', pause: 'M8 5v14M16 5v14',
  restart: 'M4 4v6h6M4 10a8.2 8.2 0 1 1 1.2 7',
}

export function StepPlayer({ graph, renderDiagram, renderIcon, steps = {} }) {
  const root = useRef(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [reduced, setReduced] = useState(true)
  const last = graph.steps.length - 1

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!media) return
    function update() {
      setReduced(media.matches)
      if (media.matches) setPlaying(false)
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!playing) return
    function pauseIfHidden() {
      if (document.hidden) setPlaying(false)
    }
    pauseIfHidden()
    document.addEventListener('visibilitychange', pauseIfHidden)
    const observer = window.IntersectionObserver && new IntersectionObserver(entries => {
      if (!entries.at(-1).isIntersecting) setPlaying(false)
    })
    if (root.current) observer?.observe(root.current)
    return () => {
      document.removeEventListener('visibilitychange', pauseIfHidden)
      observer?.disconnect()
    }
  }, [playing])

  useEffect(() => {
    if (!playing || reduced) return
    const timer = setTimeout(() => {
      setIndex(index + 1)
      if (index + 1 === last) setPlaying(false)
    }, 3000)
    return () => clearTimeout(timer)
  }, [playing, reduced, index, last])

  function move(next) {
    setPlaying(false)
    setIndex(next)
  }
  const ar = steps.locale === 'ar'
  const labels = { ...stepLabels[ar ? 'ar' : 'en'], ...steps.labels }
  function button(id, unavailable, action) {
    const label = labels[id] || stepLabels[ar ? 'ar' : 'en'][id]
    const icon = steps.renderIcon?.(id) ?? h('svg', { width: 18, height: 18, viewBox: '0 0 24 24',
      fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round',
      'aria-hidden': true }, h('path', { d: symbols[id] }))
    return h('button', { type: 'button', 'aria-disabled': unavailable,
      'aria-label': label, title: label, 'data-step-control': id,
      onClick: unavailable ? undefined : action }, icon)
  }
  const step = graph.steps[index]
  const progress = steps.progress?.(index + 1, last + 1) ??
    (ar ? `الخطوة ${index + 1} من ${last + 1}` : `Step ${index + 1} of ${last + 1}`)
  const controls = h('div', { 'data-steps': '', dir: ar ? 'rtl' : 'ltr' },
    h('div', { role: 'status', 'aria-atomic': true }, progress, h('p', { dir: 'auto' }, step.text)),
    h('div', { role: 'group', 'aria-label': labels.group },
      button('previous', index === 0, () => move(index - 1)),
      button(playing ? 'pause' : 'play', reduced || last === 0, () => {
        if (index === last) setIndex(0)
        setPlaying(!playing)
      }),
      button('next', index === last, () => move(index + 1)),
      button('restart', false, () => move(0))),
    reduced && h('small', null, labels.manual))
  return diagramView(graph, renderDiagram, renderIcon, step, controls, root)
}
