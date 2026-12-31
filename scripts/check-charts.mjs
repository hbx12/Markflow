import {chartOptions} from '@markflowjs/data/charts'
import {init} from 'echarts'
import {parseDocument} from '@markflowjs/core'
import {Markflow} from '@markflowjs/react'
import {technical} from '@markflowjs/react/technical'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import assert from 'node:assert/strict'
assert.match(renderToStaticMarkup(React.createElement(Markflow,{document:parseDocument('> [!NOTE]\n> مرحبا'),renderBlock:technical({alerts:true})})),/data-alert/)
console.log(React.version)
for (const kind of 'column bar line step area scatter pie donut funnel radial treemap'.split(' ')) {
 const chart=init(null,null,{renderer:'svg',ssr:true,width:640,height:400})
 chart.setOption(chartOptions([{id:'A',n:4},{id:'ب',n:7}],'n',kind))
 const svg=chart.renderToSVGString()
 assert(!svg.includes('NaN') && /<(path|polygon|rect) /.test(svg),kind)
 console.log(kind,svg.length)
 chart.dispose()
}
