import { createElement as h, Fragment, useEffect, useRef, useState } from 'react'

const en = {
  code: 'Copy code', available: 'Copy available', table: 'Copy table as Markdown',
  copied: 'Copied', earlier: 'Copied earlier version',
  failed: 'Clipboard unavailable. Copy the snapshot manually.',
  snapshot: 'Copy snapshot', close: 'Close',
}
const ar = {
  code: 'نسخ الكود', available: 'نسخ الكود المتاح', table: 'نسخ الجدول بصيغة Markdown',
  copied: 'تم النسخ', earlier: 'تم نسخ النسخة السابقة',
  failed: 'تعذر الوصول إلى الحافظة. انسخ النص يدويًا.',
  snapshot: 'النص المحفوظ للنسخ', close: 'إغلاق',
}

// Original two-sheet glyph shared with the Markflow demos.
function icon(state) {
  return h('svg', {
    width: 18, height: 18, viewBox: '0 0 24 24', 'aria-hidden': true,
    focusable: 'false', stroke: 'currentColor', fill: 'none', strokeWidth: 1.7,
    strokeLinecap: 'round', strokeLinejoin: 'round',
  }, state === 'close' ? h('path', { d: 'M6 6l12 12M18 6 6 18' })
    : state === 'copied' ? h('path', { d: 'M4 12.5 9.5 18 20 6' })
    : h(Fragment, null,
      h('rect', { x: 8, y: 8, width: 13, height: 13, rx: 3 }),
      h('path', { d: 'M5 16Q2.75 16 2.75 13V6Q2.75 2.75 6 2.75H13Q16 2.75 16 5' })))
}

export function Copy({ options, kind, text, open }) {
  const [result, setResult] = useState(null)
  const button = useRef(null)
  const labels = { ...(options.locale === 'ar' ? ar : en), ...options.labels }
  const label = labels[open && kind === 'code' ? 'available' : kind]
  const pending = result?.state === 'pending'
  const manual = result?.state === 'manual'
  const copied = result?.state === 'copied'
  const current = copied && result.text === text
  const message = manual ? labels.failed : copied ? (current ? labels.copied : labels.earlier) : ''

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setResult(null), 1800)
    return () => clearTimeout(timer)
  }, [copied, result])

  async function copy() {
    if (pending || !text) return
    setResult({ state: 'pending' })
    try {
      if (options.writeText) await options.writeText(text, kind)
      else await navigator.clipboard.writeText(text)
      setResult({ state: 'copied', text })
    } catch {
      setResult({ state: 'manual', text })
    }
  }

  return h('div', { 'data-markflow-copy': kind },
    h('button', {
      ref: button, type: 'button', 'data-copied': current || undefined, disabled: !text, 'aria-disabled': pending || undefined,
      'aria-label': label, title: copied ? message : label, onClick: copy,
    }, options.renderIcon
      ? h('span', { 'aria-hidden': true }, options.renderIcon(kind, current))
      : icon(current ? 'copied' : 'copy')),
    h('span', { role: 'status', 'aria-live': 'polite', dir: 'auto', 'data-manual': manual || undefined }, message),
    manual && h('textarea', {
      readOnly: true, value: result.text, dir: kind === 'code' ? 'ltr' : 'auto',
      'aria-label': labels.snapshot, onFocus: e => e.currentTarget.select(),
    }),
    manual && h('button', {
      type: 'button', 'aria-label': labels.close, title: labels.close,
      onClick() { setResult(null); button.current?.focus() },
    }, icon('close')))
}
