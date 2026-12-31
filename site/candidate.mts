import { assistantSnapshot, createDocument } from '@markflowjs/core'
import { technical } from '@markflowjs/react/technical'
import { iconAliases } from '@markflowjs/react/extensions'
import { MathView } from '@markflowjs/react/math'
import { MermaidView } from '@markflowjs/react/mermaid'
import { createDataset } from '@markflowjs/data'
import { editCell, tablePage } from '@markflowjs/data/tables'
import { polynomial } from '@markflowjs/data/polynomial'
import { chartOptions } from '@markflowjs/data/charts'

const data = createDataset({id:'a',revision:0,columns:{n:{type:'integer'}},rows:[{id:'x',n:1}]})
const updated = editCell(data,{revision:0,id:'x',field:'n',value:3},()=>true)
const doc = assistantSnapshot(createDocument({messageId:'a',generation:1}),1,
  {id:'a',role:'assistant',parts:[{type:'text',text:'مرحبا'}]})
if (!chartOptions(tablePage(updated).rows,'n','column') || updated.rows[0].n !== 3 ||
    polynomial([0,1],0,1).derivative[0] !== 1 || doc.source !== 'مرحبا' ||
    ![technical({tabs:true}),iconAliases({shield:['درع']}),MathView,MermaidView]
      .every(value=>typeof value==='function')) throw Error('Candidate contract failed')

import { calculate } from '@markflowjs/data/math'
import { projectChart, chartRegistry } from '@markflowjs/data/charts'
if (chartRegistry().length!==53 || !projectChart([{id:'x',value:30}],'gauge') ||
    typeof calculate!=='function') throw Error('Missing optional modules')

import { plotSpec, plotRegistry } from '@markflowjs/data/plots'
import { layoutRegistry } from '@markflowjs/data/layouts'
import { rowWindow, exportCSV } from '@markflowjs/data/tables'
import { academic } from '@markflowjs/react/technical'
if (plotRegistry().length!==53 || layoutRegistry().length!==19 ||
    !plotSpec([[2,1,4]],'bullet') || !academic() ||
    exportCSV(rowWindow(data.rows,{top:0,height:120,rowHeight:24}).rows,['id'])!=='"id"\r\n"x"')
  throw Error('Optional gallery contract failed')

import { filterRows, pivot, selectRows, pageSource, measureRows, importRows } from '@markflowjs/data/tables'
import { createExtensions } from '@markflowjs/react/extensions'
import { bibliography } from '@markflowjs/react/technical'
const connection=pageSource(data,async()=>({total:1,rows:data.rows}))
const page=await connection.read(0,1)
const filtered=filterRows(importRows(data,JSON.stringify(page?.rows)),[{field:'n',op:'gte',value:1}])
const scope=createExtensions().scope({allow:[],history:true})
scope.revoke()
if (pivot(filtered,'id','n','n').get('x')?.get(1)?.sum!==1n ||
    selectRows([],filtered,true)[0]!=='x'||measureRows(filtered,()=>48).move(0,'End',200)!==0 ||
    !bibliography(new Map([['demo','Sample']]),'demo') ||
    !technical({grid:true,tabs:'markdown',details:true,next:scope.props.renderBlock}))
  throw Error('Candidate host integration failed')

import { mountMarkdown } from '@markflowjs/core/dom'
import { assistantParts, textCard, runView, textSurface, openText } from '@markflowjs/core/adapters'
import type { Message } from '@markflowjs/react/message'
const message: Message = assistantParts({messageId:'m',generation:0}).read()
if (message.parts.length || ![mountMarkdown,textCard,runView,textSurface,openText].every(fn=>typeof fn==='function')) {
  throw Error('Missing independent entry')
}
