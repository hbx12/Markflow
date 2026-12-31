// Construct fresh options, never merge arbitrary properties from the model.
export function chartOptions(rows, field, kind) {
  if (!Array.isArray(rows) || !rows.length || rows.length > 500 ||
      !['column','bar','line','step','area','scatter','pie','donut','funnel','radial','treemap'].includes(kind))
    return null
  const labels = [], values = []
  for (const row of rows) {
    if (!row || typeof row.id !== 'string' || !row.id || row.id.length > 80 ||
        /[<>{}\x00-\x1f]/.test(row.id) || !Object.hasOwn(row,field) ||
        !Number.isSafeInteger(row[field])) return null
    labels.push(row.id)
    values.push(row[field])
  }
  if (new Set(labels).size !== labels.length) return null
  const base = { animation:false, tooltip:{show:false}, aria:{enabled:true} }
  if (['pie','donut','funnel','treemap'].includes(kind)) {
    if (values.some(n=>n<0) || !values.some(n=>n>0)) return null
    const type = kind === 'donut' ? 'pie' : kind
    return { ...base, series:[{ type, ...(kind==='donut'?{radius:['40%','70%']}:{}),
      data:values.map((value,i)=>({name:labels[i],value})) }] }
  }
  const category = { type:'category', data:labels }
  const value = { type:'value' }
  if (kind==='radial') return { ...base, polar:{}, radiusAxis:category, angleAxis:value,
    series:[{type:'bar',coordinateSystem:'polar',data:values}] }
  const type = ['area','step'].includes(kind) ? 'line' : kind==='column' ? 'bar' : kind
  return { ...base, xAxis:kind==='bar'?value:category, yAxis:kind==='bar'?category:value,
    series:[{ type, data:values, ...(kind==='area'?{areaStyle:{}}:{}),
      ...(kind==='step'?{step:'end'}:{}) }] }
}

// The host selects a kind. Only scalar projections cross the renderer boundary.
const schemas = {
  cleveland:'value', diverging:'value', pyramid:'a b', slope:'a b', bump:'a b c',
  pareto:'value', bollinger:'time price', qq:'a b', pp:'a b', agreement:'a b',
  survival:'time event', kde:'value', polar:'angle radius', bubbleMatrix:'x y size',
  grouped:'a b', stacked:'a b', percent:'a b', multiLine:'a b', stackedArea:'a b',
  normalizedArea:'a b', sparkline:'value', run:'value', control:'value center low high',
  histogram:'low high count', box:'low q1 median q3 high', ecdf:'value',
  bubble:'x y size', heatmap:'x y value', radar:'a b c', parallel:'a b c',
  candlestick:'open close low high', volume:'time volume', drawdown:'time price',
  yieldCurve:'years rate', depth:'price bid ask',
  tree:'parent', radialTree:'parent', sunburst:'parent value',
  sankey:'from to value', circular:'from to', dag:'from to', adjacency:'from to value',
  gauge:'value', progress:'value', waveform:'time value', phase:'x y',
  choropleth:'rate', flow:'lon lat endLon endLat amount', dotDensity:'lon lat unitsPerDot',
  clusters:'lon lat', force:'from to',
  route:'lon lat endLon endLat', geoSymbols:'lon lat size'
}
export function chartRegistry() {
  return Object.entries(schemas).map(([kind,fields])=>({kind,fields:fields.split(' ')}))
}

const number = n => Number.isFinite(n) && Math.abs(n)<=1e12
const index = n => Number.isInteger(n) && n>=0
const valueAxis = {type:'value'}
const series = (type,data,props={}) => ({type,data,...props})
const cartesian = (series,xAxis={...valueAxis},yAxis={...valueAxis}) => ({xAxis,yAxis,series})
const increasing = values => values.every((n,i)=>!i || n>values[i-1])

function hierarchy(rows,kind) {
  const nodes = rows.map(({id})=>({name:id,children:[]}))
  if (rows[0].parent!==-1) return null
  const depth = [0]
  for (let i=1;i<rows.length;i++) {
    const parent = rows[i].parent
    if (!index(parent) || parent>=i || depth[parent]>=12) return null
    depth.push(depth[parent]+1)
    nodes[parent].children.push(nodes[i])
  }
  if (kind==='sunburst') {
    for (const [i,node] of nodes.entries()) {
      if (node.children.length ? rows[i].value!==0 : rows[i].value<=0) return null
      if (!node.children.length) node.value = rows[i].value
    }
    return {series:[series('sunburst',nodes[0].children)]}
  }
  return {series:[series('tree',[nodes[0]],{layout:kind==='tree'?'orthogonal':'radial',
    initialTreeDepth:-1,expandAndCollapse:false})]}
}

function network(rows,kind) {
  const pairs = new Set()
  for (const {from,to,value} of rows) {
    if (![from,to].every(n=>index(n) && n<64) || from===to ||
        (kind==='sankey'||kind==='dag') && from>=to ||
        value!==undefined && value<=0 || pairs.has(from+':'+to)) return null
    pairs.add(from+':'+to)
  }
  const ids = [...new Set(rows.flatMap(r=>[r.from,r.to]))].sort((a,b)=>a-b)
  const labels = ids.map(n=>'N'+n)
  if (kind==='adjacency') return heat(labels,labels,rows.map(r=>[ids.indexOf(r.from),ids.indexOf(r.to),r.value]))
  const nodes = ids.map((n,i)=>({name:labels[i],x:n*50,y:i%3*50}))
  const links = rows.map(({from,to,value})=>({source:'N'+from,target:'N'+to,value}))
  if (kind==='force') return {series:[series('graph',nodes,{links,layout:'force',
    force:{layoutAnimation:false,repulsion:120,edgeLength:60},label:{show:true}})]}
  if (kind==='sankey') return {series:[series('sankey',nodes,{links})]}
  return {series:[series('graph',nodes,{links,layout:kind==='dag'?'none':'circular',
    edgeSymbol:['none','arrow'],label:{show:true}})]}
}

function heat(xs,ys,data) {
  const z = data.map(r=>r[2])
  return { ...cartesian([series('heatmap',data)],{type:'category',data:xs},{type:'category',data:ys}),
    visualMap:{min:Math.min(...z),max:Math.max(...z),show:false} }
}

function project(rows,kind,mapName) {
  const column = key=>rows.map(r=>r[key])
  const axis = {type:'category',data:column('id')}
  const values = column('value')
  const byLabel = (...items)=>cartesian(items,axis)
  switch (kind) {
    case 'cleveland':
      return cartesian([series('scatter',rows.map((r,i)=>[r.value,i]))],{type:'value',scale:true},axis)
    case 'diverging':
      if (!values.some(n=>n<0)||!values.some(n=>n>0)) return null
      return cartesian([series('bar',values)],{type:'value'},axis)
    case 'pyramid':
      if (rows.some(r=>r.a<0 || r.b<0)) return null
      return cartesian([series('bar',column('a').map(v=>-v),{name:'a',stack:'pair'}),
        series('bar',column('b'),{name:'b',stack:'pair'})],
        {type:'value',axisLabel:{formatter:v=>String(Math.abs(v))}},axis)
    case 'slope':
      if (rows.length>32) return null
      return cartesian(rows.map(r=>series('line',[r.a,r.b],{name:r.id})),
        {type:'category',boundaryGap:false,data:['a','b']})
    case 'bump':
      if (rows.some(r=>[r.a,r.b,r.c].sort().join()!=='1,2,3')) return null
      return cartesian(['a','b','c'].map(key=>series('line',column(key),{name:key})),axis,
        {type:'value',inverse:true,min:1,max:3,interval:1})
    case 'pareto': {
      if (values.some(n=>n<0) || !values.some(n=>n>0)) return null
      rows.sort((a,b)=>b.value-a.value)
      const total = column('value').reduce((a,b)=>a+b,0)
      let sum = 0
      return cartesian([series('bar',column('value')),series('line',rows.map(r=>100*(sum+=r.value)/total),
        {yAxisIndex:1})],{type:'category',data:column('id')},[{type:'value'},{type:'value',min:0,max:100}])
    }
    case 'bollinger': {
      if (rows.length<20 || !increasing(column('time')) || rows.some(r=>r.price<=0)) return null
      const lines = [[],[],[]]
      for (let i=19;i<rows.length;i++) {
        const window = rows.slice(i-19,i+1)
        const mean = window.reduce((s,r)=>s+r.price,0)/20
        const sd = Math.sqrt(window.reduce((s,r)=>s+(r.price-mean)**2,0)/20)
        lines.forEach((line,j)=>line.push([rows[i].time,mean+(j-1)*2*sd]))
      }
      return cartesian([series('line',rows.map(r=>[r.time,r.price]),{name:'Price'}),
        ...lines.map((line,i)=>series('line',line,{name:['Lower','Mean','Upper'][i]}))],
        {type:'value',scale:true},{type:'value',scale:true})
    }
    case 'qq': case 'pp': {
      const a = column('a').sort((x,y)=>x-y), b = column('b').sort((x,y)=>x-y)
      if (kind==='qq') return cartesian([series('scatter',a.map((v,i)=>[v,b[i]]))])
      const points = [...new Set([...a,...b])].sort((x,y)=>x-y)
      return cartesian([series('scatter',points.map(t=>[a.filter(x=>x<=t).length/a.length,
        b.filter(x=>x<=t).length/b.length]))])
    }
    case 'agreement': {
      if (rows.length<2) return null
      const data = rows.map(r=>[(r.a+r.b)/2,r.a-r.b])
      const mean = data.reduce((s,p)=>s+p[1],0)/data.length
      const sd = Math.sqrt(data.reduce((s,p)=>s+(p[1]-mean)**2,0)/(data.length-1))
      const xs = data.map(p=>p[0])
      if (Math.min(...xs)===Math.max(...xs)) return null
      return cartesian([series('scatter',data),...[-1.96,0,1.96].map(z=>
        series('line',[Math.min(...xs),Math.max(...xs)].map(x=>[x,mean+z*sd]),{showSymbol:false}))])
    }
    case 'survival': {
      if (rows.some(r=>r.time<0||![0,1].includes(r.event))) return null
      rows.sort((a,b)=>a.time-b.time)
      const points = [[0,1]]
      let atRisk = rows.length, probability = 1
      for (const time of new Set(column('time'))) {
        const group = rows.filter(r=>r.time===time)
        probability *= 1-group.filter(r=>r.event).length/atRisk
        points.push([time,probability])
        atRisk -= group.length
      }
      return cartesian([series('line',points,{step:'end'})],{type:'value',min:0},{type:'value',min:0,max:1})
    }
    case 'kde': {
      if (values.length<2) return null
      const mean = values.reduce((a,b)=>a+b,0)/values.length
      const sd = Math.sqrt(values.reduce((s,v)=>s+(v-mean)**2,0)/(values.length-1))
      const h = 1.06*sd*values.length**(-.2)
      if (!(h>=1e-12)) return null
      const left = Math.min(...values)-3*h, right = Math.max(...values)+3*h
      return cartesian([series('line',Array.from({length:129},(_,i)=>{
        const x = left+(right-left)*i/128
        const density = values.reduce((s,v)=>s+Math.exp(-0.5*((x-v)/h)**2),0)
        return [x,density/(h*values.length*Math.sqrt(2*Math.PI))]
      }),{showSymbol:false})],{type:'value',scale:true})
    }
    case 'polar':
      if (rows.some(r=>r.angle<0||r.angle>=360||r.radius<0)) return null
      return {polar:{},radiusAxis:{type:'value'},angleAxis:{type:'value',min:0,max:360},
        series:[series('scatter',rows.map(r=>[r.radius,r.angle]),{coordinateSystem:'polar'})]}
    case 'bubbleMatrix': {
      if (rows.some(r=>r.size<=0) || new Set(rows.map(r=>r.x+':'+r.y)).size!==rows.length) return null
      const xs = [...new Set(column('x'))], ys = [...new Set(column('y'))]
      const max = Math.max(...column('size'))
      return cartesian([series('scatter',rows.map(r=>({value:[xs.indexOf(r.x),ys.indexOf(r.y)],
        symbolSize:32*Math.sqrt(r.size/max)})))],{type:'category',data:xs.map(String)},{type:'category',data:ys.map(String)})
    }
    case 'grouped': case 'stacked': case 'percent':
    case 'multiLine': case 'stackedArea': case 'normalizedArea': {
      const area = kind.endsWith('Area')
      const normalized = kind==='percent'||kind==='normalizedArea'
      if (normalized && rows.some(r=>r.a<0||r.b<0||r.a+r.b===0)) return null
      return byLabel(...['a','b'].map(key=>series(area||kind==='multiLine'?'line':'bar',
        rows.map(r=>normalized?100*r[key]/(r.a+r.b):r[key]),{name:key,
          ...(area?{areaStyle:{}}:{}),...(area||normalized||kind==='stacked'?{stack:'total'}:{})})))
    }
    case 'sparkline': return {...byLabel(series('line',values,{showSymbol:false})),
      xAxis:{...axis,show:false},yAxis:{type:'value',show:false},grid:{top:4,right:4,left:4,bottom:4}}
    case 'run': {
      const sorted = [...values].sort((a,b)=>a-b)
      const m = Math.floor(rows.length/2)
      const median = (sorted[m]+sorted[rows.length-1-m])/2
      return byLabel(series('line',values),series('line',values.map(()=>median),{name:'Median',showSymbol:false}))
    }
    case 'control':
      if (rows.some(r=>r.low>=r.center||r.high<=r.center)) return null
      return byLabel(...['value','center','low','high'].map(key=>series('line',column(key),{name:key})))
    case 'histogram': {
      const width = rows[0].high-rows[0].low
      if (width<=0 || rows.some((r,i)=>!index(r.count)||r.high-r.low!==width||i && rows[i-1].high!==r.low)) return null
      return cartesian([series('bar',column('count'),{barWidth:'100%'})],
        {type:'category',data:rows.map(r=>r.low+'–'+r.high)})
    }
    case 'box':
      if (rows.some(r=>r.low>r.q1||r.q1>r.median||r.median>r.q3||r.q3>r.high)) return null
      return byLabel(series('boxplot',rows.map(r=>[r.low,r.q1,r.median,r.q3,r.high])))
    case 'ecdf': {
      values.sort((a,b)=>a-b)
      const points = [[values[0],0]]
      values.forEach((v,i)=>{if (values[i+1]!==v) points.push([v,(i+1)/values.length])})
      return cartesian([series('line',points,{step:'end'})],{type:'value',scale:true},{type:'value',min:0,max:1})
    }
    case 'bubble': case 'geoSymbols': {
      if (rows.some(r=>r.size<=0)) return null
      const max = Math.max(...column('size'))
      const geo = kind==='geoSymbols'
      const data = rows.map(r=>({value:geo?[r.lon,r.lat]:[r.x,r.y],symbolSize:40*Math.sqrt(r.size/max)}))
      return geo ? {series:[series('scatter',data,{coordinateSystem:'geo'})]} : cartesian([series('scatter',data)])
    }
    case 'choropleth': {
      const rates=column('rate')
      if (Math.min(...rates)===Math.max(...rates)) return null
      return {series:[series('map',rows.map(r=>({name:r.id,value:r.rate})),{map:mapName})],
        visualMap:{min:Math.min(...rates),max:Math.max(...rates),show:false}}
    }
    case 'flow': {
      const max=Math.max(...column('amount'))
      if (rows.some(r=>r.amount<=0 || r.lon===r.endLon && r.lat===r.endLat)) return null
      return {series:[series('lines',rows.map(r=>({coords:[[r.lon,r.lat],[r.endLon,r.endLat]],value:r.amount,
        lineStyle:{width:10*r.amount/max,opacity:.8}})),{coordinateSystem:'geo',symbol:['none','arrow']})]}
    }
    case 'dotDensity':
      if (rows.some(r=>r.unitsPerDot<=0||r.unitsPerDot!==rows[0].unitsPerDot)) return null
      return {series:[series('scatter',rows.map(r=>[r.lon,r.lat]),{coordinateSystem:'geo',symbolSize:5,
        name:String(rows[0].unitsPerDot)+' per dot'})]}
    case 'clusters': {
      const cells=new Map()
      for (const {lon,lat} of rows) {
        const key=Math.floor(lon)+':'+Math.floor(lat)
        const cell=cells.get(key)??[0,0,0]
        cell[0]+=lon
        cell[1]+=lat
        cell[2]++
        cells.set(key,cell)
      }
      return {series:[series('scatter',Array.from(cells.values(),([a,b,count])=>({
        value:[a/count,b/count,count],name:String(count),symbolSize:Math.min(60,15*Math.sqrt(count))
      })),{coordinateSystem:'geo',label:{show:true,formatter:'{b}'}})]}
    }
    case 'route': return {series:[series('lines',rows.map(r=>({coords:[[r.lon,r.lat],[r.endLon,r.endLat]]})),
      {coordinateSystem:'geo',symbol:['none','arrow']})]}
    case 'heatmap': {
      const xs = [...new Set(column('x'))].sort((a,b)=>a-b)
      const ys = [...new Set(column('y'))].sort((a,b)=>a-b)
      if (new Set(rows.map(r=>r.x+':'+r.y)).size!==rows.length) return null
      return heat(xs.map(String),ys.map(String),rows.map(r=>[xs.indexOf(r.x),ys.indexOf(r.y),r.value]))
    }
    case 'parallel': return {parallelAxis:['a','b','c'].map((name,dim)=>({name,dim})),
      series:[series('parallel',rows.map(r=>[r.a,r.b,r.c]))]}
    case 'radar':
      if (rows.some(r=>Math.min(r.a,r.b,r.c)<0)) return null
      return {radar:{indicator:['a','b','c'].map(name=>({name,max:5*Math.ceil(Math.max(1,...column(name))/5)}))},
        series:[series('radar',rows.map(r=>({name:r.id,value:[r.a,r.b,r.c]})))]}
    case 'candlestick':
      if (rows.some(r=>r.low>Math.min(r.open,r.close)||r.high<Math.max(r.open,r.close))) return null
      return byLabel(series('candlestick',rows.map(r=>[r.open,r.close,r.low,r.high])))
    case 'volume': case 'waveform': case 'yieldCurve': case 'phase': case 'drawdown': {
      const x = kind==='yieldCurve'?'years':kind==='phase'?'x':'time'
      if (kind!=='phase' && !increasing(column(x))) return null
      if (kind==='volume' && rows.some(r=>r.volume<0) || kind==='yieldCurve' && rows.some(r=>r.years<=0) ||
          kind==='drawdown' && rows.some(r=>r.price<=0)) return null
      let peak = 0
      const data = rows.map(r=>{
        if (kind==='drawdown') {
          peak = Math.max(peak,r.price)
          return [r.time,100*(r.price/peak-1)]
        }
        return [r[x],r.volume ?? r.rate ?? r.y ?? r.value]
      })
      return cartesian([series(kind==='volume'?'bar':'line',data,{showSymbol:false})],{type:'value',scale:true})
    }
    case 'depth':
      if (!increasing(column('price')) || rows.some(r=>r.price<=0||r.bid<0||r.ask<0||
        (r.bid>0)===(r.ask>0))) return null
      if (!rows[0].bid || !rows.at(-1).ask || rows.some((r,i)=>i && r.bid && rows[i-1].ask)) return null
      return cartesian(['bid','ask'].map(key=>{
        const side = rows.filter(r=>r[key])
        if (key==='bid') side.reverse()
        let sum = 0
        return series('line',side.map(r=>[r.price,sum+=r[key]]),{name:key,step:'end',areaStyle:{}})
      }),{type:'value',scale:true})
    case 'tree': case 'radialTree': case 'sunburst': return hierarchy(rows,kind)
    case 'force': case 'dag': case 'circular': case 'sankey': case 'adjacency': return network(rows,kind)
    case 'gauge': case 'progress':
      if (values.some(v=>v<0||v>100)) return null
      if (kind==='gauge') return rows.length===1?{series:[series('gauge',[{value:values[0]}])]}:null
      return cartesian([series('bar',values,{showBackground:true})],{type:'value',min:0,max:100},axis)
    default: return null
  }
}

export function projectChart(input, kind, mapName) {
  if (typeof kind!=='string'||!Object.hasOwn(schemas,kind)||!Array.isArray(input)||
      !input.length||input.length>500) return null
  const fields = schemas[kind].split(' ')
  const rows = [], seen = new Set()
  for (const row of input) {
    if (!row || typeof row.id!=='string'||!row.id.length || row.id.length>80 ||
        /[<>{}\x00-\x1f]/.test(row.id)||seen.has(row.id)) return null
    seen.add(row.id)
    const item = {id:row.id}
    for (const key of fields) {
      if (!Object.hasOwn(row,key)||!number(row[key])) return null
      item[key] = row[key]
    }
    rows.push(item)
  }
  const geo = ['route','geoSymbols','flow','choropleth','dotDensity','clusters'].includes(kind)
  if (geo && (typeof mapName!=='string'||!/^mf-[a-z0-9-]{1,48}$/.test(mapName) ||
    rows.some(r=>Math.abs(r.lon)>180||Math.abs(r.lat)>90||
      ((kind==='route'||kind==='flow') && (Math.abs(r.endLon)>180||Math.abs(r.endLat)>90))))) return null
  const options = project(rows,kind,mapName)
  return options && {animation:false,tooltip:{show:false},aria:{enabled:true},
    ...(geo&&kind!=="choropleth"?{geo:{map:mapName}}:{}), ...options}
}
