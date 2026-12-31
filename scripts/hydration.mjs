import {createElement as h, useState} from 'react'
import katex from 'katex'
import {MathView} from '@markflowjs/react/math'
import {parseDocument} from '@markflowjs/core'
import {Markflow} from '@markflowjs/react'
import {academic,technical} from '@markflowjs/react/technical'

const document=parseDocument('مرحبا **Tokyo**\n\n~~~tabs\n:: A\n==first==\n:: B\n**second**\n~~~')
export function Hydration() {
  const [count,set]=useState(0)
  return h('main',null,h(Markflow,{document,renderText:academic(),renderBlock:technical({tabs:'markdown'})}),
    h(MathView,{engine:katex,source:'\\frac{1}{2}'}),
    h('button',{id:'counter',onClick:()=>set(count+1)},count))
}
