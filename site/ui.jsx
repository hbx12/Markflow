import React, { useEffect, useState } from 'react'

const paths = {
  arrow: 'M4 12h16m-7-7 7 7-7 7', compare: 'M3 7h17l-4-4m5 14H4l4 4',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  moon: 'M20 14A9 9 0 0 1 10 4a9 9 0 1 0 10 10Z',
  globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18',
  table: 'M3 4h18v16H3zM3 9h18M3 15h18M10 9v11',
  diagram: 'M9 3h6v5H9zM3 16h6v5H3zm12 0h6v5h-6zM12 8v4m-6 4v-4h12v4',
  play: 'M7 4l12 8-12 8z', pause:'M8 5v14m8-14v14',
  replay: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  copy:'M9 9h11v12H9zM5 16H4V3h11v2', done:'m4 12 5 5L20 6',
  search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  eye:'M2 12q10-15 20 0-10 15-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  pulse:'M2 12h5l3-8 4 16 3-8h5',
}
export function Icon({ name }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7"><path d={paths[name]}/></svg>
}
export function Tool({ label, icon, ...props }) {
  return <button title={label} aria-label={label} {...props}><Icon name={icon}/></button>
}
export function Copy({ value, t, label, iconLabel }) {
  const [result, set] = useState(null)
  useEffect(() => {
    if (result?.ok) {
      const timer = setTimeout(() => set(null), 1800)
      return () => clearTimeout(timer)
    }
  }, [result])
  async function copy() {
    try { await navigator.clipboard.writeText(value); set({ ok:true }) }
    catch { set({ value }) }
  }
  return <>
    {label ? <button className="copy-page" onClick={copy}>
      <Icon name={result?.ok ? 'done' : 'copy'}/>{result?.ok ? t('Copied','تم النسخ') : label}
    </button> : <Tool icon={result?.ok ? 'done' : 'copy'} label={iconLabel ?? t('Copy','نسخ')} onClick={copy}/>}
    <span role="status" className="sr">{result?.ok && t('Copied','تم النسخ')}</span>
    {result?.value && <div className="manual">
      <textarea aria-label={t('Copy manually','انسخ يدويًا')} readOnly onFocus={e=>e.target.select()} value={result.value}/>
      <button onClick={()=>set(null)}>{t('Close','إغلاق')}</button>
    </div>}
  </>
}
