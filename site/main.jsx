import { Showcase } from './Showcase.jsx'
import React, { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import '@markflowjs/react/theme.css'
import './style.css'
import './lab.css'
import { Wave } from './Wave.jsx'
import { Stream } from './Stream.jsx'
import { Copy, Icon, Tool } from './ui.jsx'
import mark from './mark.svg'
const Experiments = React.lazy(() => import('./Experiments.jsx'))
const Lab = React.lazy(() => import('./Lab.jsx'))
const Docs = React.lazy(() => import("./Docs.jsx"))

const installCommands = {
  npm: 'npm install @markflowjs/core @markflowjs/react',
  npx: 'npx npm@latest install @markflowjs/core @markflowjs/react'
}
const motion = matchMedia('(prefers-reduced-motion: reduce)')
function App() {
  const [installer, setInstaller] = useState('npm')
  const installCommand = installCommands[installer]
  const [draft, edit] = useState(null)
  const [rtlDraft, editRtl] = useState(null)
  const [hash, route] = useState(location.hash)
  const [lang, language] = useState(localStorage.lang==='ar'?'ar':'en')
  const [theme, toggle] = useState(localStorage.theme==='light'?'light':'dark')
  const [reduced, reduce] = useState(motion.matches)
  const ar = lang==='ar'
  const t = (en,arabic)=>ar?arabic:en
  const [,slug,section] = hash.split('/')
  const rtlSample = hash === '#play/rtl'
  const page = hash.split('/')[0]==='#experiments'?'experiments':hash.startsWith('#docs')?'docs':(hash==='#play' || rtlSample)?'play':hash==='#compare'?'compare':'home'
  const links = {home:t('Home','الرئيسية'), play:t('Playground','المحرر'), experiments:t('Experiments','تجارب'), compare:t('Compare','المقارنة'), docs:t('Docs','الوثائق')}
  useEffect(()=>{
    const change = () => {route(location.hash); window.scrollTo(0,0)}
    const update = () => reduce(motion.matches)
    window.addEventListener('hashchange',change)
    motion.addEventListener('change',update)
    return ()=>{window.removeEventListener('hashchange',change); motion.removeEventListener('change',update)}
  },[])
  React.useInsertionEffect(()=>{ document.documentElement.dataset.theme = theme },[theme])
  useEffect(()=>{
    const root = document.documentElement
    root.dir = ar?'rtl':'ltr'
    root.lang = localStorage.lang = lang
    localStorage.theme = theme
    if (page !== 'docs') {
      const title = page === 'home' ? t('Streaming Markdown for AI chat', 'ماركداون متدفق لمحادثات الذكاء الاصطناعي') : links[page]
      document.title = 'Markflow — ' + title
    }
  },[lang,theme,page])
  return <>
    <button className="skip-main" onClick={()=>document.getElementById('content').focus()}>
      {t('Skip to content','انتقل إلى المحتوى')}
    </button>
    <header className="top"><div className="wrap">
      <a href="#home" className="brand" dir="ltr"><img src={mark} width="34" alt=""/>Markflow</a>
      <nav>{Object.entries(links).map(([key,label])=><a key={key} href={'#'+key} aria-current={page===key?'page':undefined}>{label}</a>)}</nav>
      <div className="tools">
        <button onClick={()=>language(ar?'en':'ar')}><Icon name="globe"/>{t('العربية','English')}</button>
        <Tool icon={theme==='dark'?'sun':'moon'} label={theme==='dark'?t('Light mode','الوضع الفاتح'):t('Dark mode','الوضع الداكن')} onClick={()=>toggle(theme==='dark'?'light':'dark')}/>
      </div>
    </div></header>
    <main id="content" tabIndex={-1} className="wrap" key={page==='play'?page:lang+page}>
      {page==='experiments'?<React.Suspense fallback={<p role="status">{t('Loading experiments…','تحميل التجارب…')}</p>}>
        <Experiments {...{t,theme,reduced,slug}}/>
      </React.Suspense>:page==='play'?<React.Suspense fallback={<p role="status">{t('Loading editor…','جارٍ تحميل المحرر…')}</p>}>
        <Lab key={hash} {...{t,theme,reduced,rtlSample}}
          draft={rtlSample ? rtlDraft : draft} edit={rtlSample ? editRtl : edit}/>
      </React.Suspense>:page==='docs'?<React.Suspense fallback={<p role="status">{t('Loading guides…','جارٍ تحميل الأدلة…')}</p>}>
        <Docs {...{ theme, t, lang, slug, section }}/>
      </React.Suspense>:<>
        {page==='home'?<div className="hero">
          <div className="art"><Wave theme={theme} reduced={reduced}/></div>
          <div className="intro">
            <div className="eyebrow"><i className="on"/>{t('Streaming Markdown engine','محرك ماركداون متدفق')}</div>
            <h1>{t('Markdown','ماركداون')}<br/>{t('in motion','ينبض بالحركة')}<em>.</em></h1>
            <p>{t('Turn streaming Markdown into rich, interactive responses. Render code, tables and diagrams as the text arrives.','حوّل النص المتدفق إلى ردود تفاعلية. اعرض الكود والجداول والمخططات أثناء وصول النص.')}</p>
            <div className="actions">
              <a className="primary" href="#docs/start">{t('Get started','ابدأ الآن')}<Icon name="arrow"/></a>
              <a className="secondary" href="#play"><Icon name="play"/>{t('Playground','جرّب الآن')}</a>
            </div>
            <div className="install-method" role="group" aria-label={t('Install command','أمر التثبيت')}>
              {Object.keys(installCommands).map(name =>
                <button key={name} aria-pressed={name === installer} onClick={()=>setInstaller(name)}>{name}</button>
              )}
            </div>
            <div className="quick-install" dir="ltr">
              <span aria-hidden="true">$</span>
              <code>{installCommand}</code>
              <Copy key={installer} value={installCommand} t={t} iconLabel={t('Copy install command for React','نسخ أمر تثبيت Markflow لمشروع React')}/>
            </div>
          </div>
        </div>:<div className="lead">
          <div className="eyebrow"><Icon name="compare"/>{t('Renderer comparison','مقارنة العارضين')}</div>
          <h1>{t('One stream, two views','بث واحد بعرضين')}<em>.</em></h1>
          <p>{t('Pause at any chunk to inspect how each renderer handles unfinished Markdown.','أوقف البث عند أي دفعة لتفحّص طريقة عرض النص غير المكتمل.')}</p>
        </div>}
        <Stream theme={theme} t={t} compare={page==='compare'} reduced={reduced}/>
        {page==='compare' && <a className="edit-link" href="#play"><Icon name="code"/>{t('Compare your own Markdown in the playground','قارن نصّك في ساحة التجربة')} ↗</a>}
        <a className="edit-link" href="#experiments"><Icon name="pulse"/>{t('Explore live experiments','استكشف التجارب الحية')} <Icon name="arrow"/></a>
        <a className="edit-link" href="#docs/preview"><Icon name="code"/>{t('Install','تثبيت')} <bdi dir="ltr">0.2.0</bdi> ↗</a>
        {page==='home' && <Showcase t={t} theme={theme}/>}
      </>}
    </main>
    <footer className="wrap"><a href="#docs/start">{t('Getting started','دليل البدء')}</a><bdi dir="ltr" className="signature">HABEB BADER | حبيب بدر</bdi><a href="https://github.com/hbx12/Markflow" dir="ltr">GitHub</a><a href="#docs/safety">{t('Security','الأمان')}</a></footer>
  </>
}
createRoot(document.querySelector('#root')).render(<App/>)
