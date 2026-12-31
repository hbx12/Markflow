import React,{useState} from 'react'
import katex from 'katex'
import { MathView,FormulaEditor } from '@markflowjs/react/math'
import {Copy} from './ui.jsx'

export default function Formula({t,...props}) {
  const [source,set]=useState(props.source)
  const [editing,edit]=useState(false)
  return <>
    <MathView {...props} engine={katex}/>
    <button type="button" aria-expanded={editing} onClick={()=>edit(!editing)}>{t('Edit a copy','حرّر نسخة')}</button>
    {editing && <div className="xp-calc">
      <FormulaEditor source={source} engine={katex} onChange={set} label={t('TeX draft','مسودة TeX')}
        invalidLabel={t('Cannot render this draft','تعذر عرض المسودة')}/>
      <Copy value={source} t={t} iconLabel={t('Copy TeX','نسخ TeX')}/>
    </div>}
  </>
}
