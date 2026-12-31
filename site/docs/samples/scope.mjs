import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { createExtensions } from '@markflowjs/react/extensions'

const trophy = {kind:'icon',id:'league:cup',version:1,source:'example'}
const base = createExtensions()
  .add({...trophy,render:() => h('span',null,'Cup')})
  .add({kind:'component',id:'league.rank',version:1,source:'example',
    parse:({rank}) => Number.isSafeInteger(rank) && rank > 0 ? {rank} : null,
    render:({rank}) => h('strong',null,'Rank ',rank)})
const local = base.replace({...trophy,render:() => h('b',null,'Gold')})
const options = {allow:['league:cup','league.rank'],aliases:{'league:cup':['كأس','winner']}}
const document = parseDocument(':icon[كأس, Winner]:\n\n~~~component\n' +
  '{"component":"league.rank","version":1,"props":{"rank":2}}\n~~~')
function show(registry, history=false) {
  const scope = registry.scope({...options, history})
  try { return renderToStaticMarkup(h(Markflow,{document,...scope.props})) }
  finally { scope.revoke() }
}
console.log(show(base).includes('Cup'), show(local).includes('Gold'),
  show(local).includes('Rank 2'), show(local,true).includes('league.rank'))
