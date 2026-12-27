import React, { useEffect, useRef, useState } from 'react'
import { createDocument, applyInput, parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { Copy, Icon } from './ui.jsx'
import { highlights } from './highlight.js'
import './showcase.css'

function Section({ children }) {
  const ref = useRef(null)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('entered')
      observer.disconnect()
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return <section ref={ref} className="chapter">{children}</section>
}

function Pipeline({ t }) {
  const [step, move] = useState(0)
  const id = { messageId: 'stages', generation: 1 }
  const chunks = [t('## Flight **','## الرحلة **'), 'MF 204**\n\n', t('Gate **B4**','البوابة **B4**')]
  let doc = createDocument(id)
  for (let i=0; i<=step; i++) {
    doc = applyInput(doc, { ...id, seq:i+1, kind:'append', text:chunks[i] })
  }
  if (step===2) doc = applyInput(doc, { ...id, seq:4, kind:'finish' })
  const labels = [t('First chunk','أول دفعة'),t('Close the bold text','إغلاق التنسيق'),t('Finish','اكتمال الرد')]
  return <Section>
    <div className="eyebrow">01 / {t('Under the hood','تحت الغطاء')}</div>
    <h2>{t('From a chunk to a document.','من أول دفعة إلى مستند.')}</h2>
    <p>{t('Choose a point in the reply. Inspect the accumulated source, the parser’s block states and the React output together.',
      'اختر مرحلة من الرد وشاهد النص المتراكم وحالة كل كتلة في المحلل ونتيجة العرض معًا.')}</p>
    <div className="phases">
      {labels.map((label,i)=><button key={i} aria-pressed={step===i} onClick={()=>move(i)}>
        <b>0{i+1}</b>{label}
      </button>)}
    </div>
    <div className="stages" key={step}>
      <div><small>Markdown</small><pre dir="auto">{doc.source}</pre></div>
      <div><small>@markflowjs/core</small>
        {doc.blocks.map(block=><div className="state" key={block.key} dir="ltr">
          {block.kind} <strong>{block.state}</strong>
        </div>)}
      </div>
      <div><small>@markflowjs/react</small><Markflow document={doc}/></div>
    </div>
  </Section>
}

function Controls({t}) {
  const [custom, toggle] = useState(true)
  const [arabic, flip] = useState(true)
  const task = parseDocument(t('## Boarding pass\n\nRiyadh → Tokyo','## بطاقة الصعود\n\nالرياض ← طوكيو'))
  const greeting = parseDocument(arabic ? 'مرحبًا **Sara**، رحلتك إلى 東京 غدًا.' : 'Welcome **سارة**, your flight to 東京 is tomorrow.')
  return <Section>
    <div className="eyebrow">02 / {t('Live examples','تجارب مباشرة')}</div>
    <h2>{t('Make the output yours.','نسّق العرض بطريقتك.')}</h2>
    <div className="minis">
      <div>
        <div className="stage-art">
          <div className={custom?'ticket':'plain'}>
            <Markflow document={task} headless={custom}
              renderBlock={(block,view)=>custom && block.kind==='heading'
                ? <header><Icon name="globe"/>{view()}</header> : view()}/>
          </div>
        </div>
        <h3>{t('Bring your own components','استخدم مكوناتك')}</h3>
        <p>{t('Switch between the theme and a Headless view with a custom heading.',
          'بدّل بين الثيم وعرض Headless مع عنوان مخصّص.')}</p>
        <button className="secondary" onClick={()=>toggle(!custom)}><Icon name="compare"/>
          {custom?t('Use default','الثيم الافتراضي'):t('Use Headless','عرض Headless')}</button>
      </div>
      <div>
        <div className="stage-art">
          <div className="greeting" key={String(arabic)}>
            <small>{arabic?'RTL':'LTR'} / dir="auto"</small>
            <Markflow document={greeting}/>
          </div>
        </div>
        <h3>{t('Follow the text direction','اتجاه يتبع النص')}</h3>
        <p>{t('Change the first language. Watch the paragraph align while the page stays put.',
          'غيّر لغة بداية الفقرة لتتغير محاذاتها مع بقاء اتجاه الصفحة.')}</p>
        <button className="secondary" onClick={()=>flip(!arabic)}><Icon name="globe"/>
          {arabic?t('English first','الإنجليزية أولًا'):t('Arabic first','العربية أولًا')}</button>
      </div>
    </div>
  </Section>
}

export function Showcase({ t, theme }) {
  const code = `import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'

export function Reply({ text }) {
  const doc = parseDocument(text)
  return <Markflow document={doc} headless />
}`
  return <>
    <div className="launch">
      {[
        ['play','code',t('Try your Markdown','جرّب نصّك'),t('Paste a reply. Stop halfway through a code fence and inspect the prefix.','الصق ردًا وأوقف البث وسط كتلة كود لتفحص ما وصل.')],
        ['compare','compare',t('Compare renderers','قارن العارضين'),t('Follow one stream in Markflow and Streamdown, side by side.','تابع الدفعات نفسها في Markflow وStreamdown جنبًا إلى جنب.')],
        ['docs/chat','pulse',t('Build a mini chat','ابنِ محادثة'),t('Connect a local stream, retry a failed reply and restore history.','اربط بثًا محليًا وأعد محاولة ردّ فاشل واسترجع السجل.')]
      ].map(([route,icon,title,description])=><a key={route} href={'#'+route}>
        <b aria-hidden="true"/><Icon name={icon}/><strong>{title}<Icon name="arrow"/></strong><p>{description}</p>
      </a>)}
    </div>
    <section className="chapter reel" aria-labelledby="reel-title">
      <div>
        <div className="eyebrow"><Icon name="play"/> {t('Screen recording','تسجيل الشاشة')} · <bdi dir="ltr">00:12</bdi></div>
        <h2 id="reel-title">{t('Before the fence closes.','قبل اكتمال الكود.')}</h2>
        <p id="reel-summary">{t('TypeScript takes on color as chunks arrive. Then follow a request from browser to edge to origin.',
          'يتلوّن كود TypeScript مع وصول الدفعات. بعدها تتبّع الطلب من المتصفح إلى خادم الحافة ثم الخادم الأصلي.')}</p>
        <a className="edit-link" href="#experiments/code">{t('Try live code','جرّب البث بنفسك')} <Icon name="arrow"/></a>
      </div>
      <video controls muted playsInline preload="none" width="1152" height="648"
        aria-labelledby="reel-title" aria-describedby="reel-summary"
        poster="./media/stream.webp" src="./media/stream.mp4"/>
    </section>
    <Pipeline t={t}/>
    <Controls t={t}/>
    <Section>
      <div className="integration">
        <div>
          <div className="eyebrow">03 / {t('Integration','الدمج')}</div>
          <h2>{t('Start with one reply.','ابدأ برد واحد.')}</h2>
          <p>{t('After installation from npm, pass a complete Markdown string to this React component.',
            'بعد التثبيت من npm، مرّر نص ماركداون كاملًا إلى مكوّن React هذا.')}</p>
          <div className="actions"><a className="primary" href="#docs/start">{t('Installation guide','دليل التثبيت')} <Icon name="arrow"/></a></div>
        </div>
        <div className="snippet">
          <div className="cap">Reply.jsx<Copy value={code} t={t}/></div>
          <Markflow document={parseDocument('~~~jsx\n'+code+'\n~~~')} renderBlock={highlights[theme]}/>
        </div>
      </div>
    </Section>
  </>
}
