// Numeric tuples only. No chart config, templates, filenames or URLs from content.
const shapes = {
  calendar:'day value', seasonal:'period value', spiral:'period value', stemLeaf:'value',
  alluvial:'a b c weight', marimekko:'a b',
  renko:'price box', pointFigure:'price box', timeline:'time',
  surface:'x y z', points3d:'x y z', line3d:'x y z', mesh:'x y z', cone:'x y z u v w',
  iso:'x y z scalar', volume3d:'x y z scalar', slice:'x y z scalar', streamtube:'x y z u v w',
  quiver:'x y u v', spectrogram:'time frequency power', complex:'real imaginary',
  contour:'x y z', density:'x y', ternary:'a b c', splom:'a b c', marginal:'x y',
  correlation:'a b c', violin:'value', strip:'value', rug:'value', forest:'low estimate high',
  errors:'x y error', raincloud:'value', ridge:'group value',
  ohlc:'time open high low close', waterfall:'delta', bullet:'actual target max',
  lollipop:'value', dumbbell:'a b', range:'low high', band:'time lower mean upper',
  fan:'time p05 p25 p50 p75 p95', icicle:'parent weight', waffle:'count',
  parallelSets:'a b c', bipartite:'left right', arc:'from to',
  event:'time lane', gantt:'start finish', interval:'start finish lane',
  swimlane:'start finish lane', latency:'start dns connect response', cohort:'cohort period remaining'
}
export function plotRegistry() {
  return Object.entries(shapes).map(([kind,fields])=>({kind,fields:fields.split(' ')}))
}
const trace = (type,props)=>({type,...props})
const path = (x,y,mode='lines',props={})=>trace('scatter',{x,y,mode,...props})
const ordered = a=>a.every((v,i)=>!i || v>a[i-1])
const index = n=>Number.isInteger(n)&&n>=0&&n<64
const extent = a=>Math.max(...a)-Math.min(...a)
const unique = a=>[...new Set(a)].sort((a,b)=>a-b)
function grid(rows,dims) {
  const axes = Array.from({length:dims},(_,i)=>unique(rows.map(r=>r[i])))
  if (axes.some(a=>a.length<2) || axes.reduce((p,a)=>p*a.length,1)!==rows.length) return null
  const key = r=>r.slice(0,dims).join(':')
  if (new Set(rows.map(key)).size!==rows.length) return null
  return axes
}

export function plotSpec(input,kind) {
  if (typeof kind!=='string'||!Object.hasOwn(shapes,kind)||!Array.isArray(input)||
      !input.length||input.length>256) return null
  const width = shapes[kind].split(' ').length
  const rows = []
  for (const row of input) {
    if (!Array.isArray(row)||row.length!==width||![...row].every(n=>Number.isFinite(n)&&Math.abs(n)<=1e8))
      return null
    rows.push([...row])
  }
  const cols = Array.from({length:width},(_,i)=>rows.map(r=>r[i]))
  const [x,y,z,u,v,w] = cols
  const ids = rows.map((_,i)=>i+1)
  const n = rows.length
  const result = (data,layout={})=>({data,layout})
  const one = (type,props,layout)=>result([trace(type,props)],layout)
  switch (kind) {
    case 'calendar': {
      if (!x.every(day=>Number.isInteger(day)&&day>=0&&day<=36500)||!ordered(x)||x.at(-1)-x[0]>365) return null
      // UTC epoch day zero is Thursday. Weeks begin on Monday.
      const start=x[0]-(x[0]+3)%7
      const count=1+Math.floor((x.at(-1)-start)/7)
      const data=Array.from({length:7},()=>Array(count).fill(null))
      rows.forEach(([day,val])=>{data[(day-start)%7][Math.floor((day-start)/7)]=val})
      return one('heatmap',{z:data,x:data[0].map((_,i)=>new Date((start+7*i)*86400000).toISOString().slice(0,10)),
        y:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],xgap:2,ygap:2},{yaxis:{autorange:'reversed'}})
    }
    case 'seasonal': {
      if (n<4||!index(x[0])||x[0]<2||x[0]>12||!x.every(s=>s===x[0])||n%x[0]||n<2*x[0]) return null
      const traces=[]
      for (let s=0;s<x[0];s++) {
        const a=y.filter((_,i)=>i%x[0]===s)
        const t=a.map((_,i)=>s*(a.length+1)+i)
        const mean=a.reduce((sum,v)=>sum+v,0)/a.length
        traces.push(path(t,a,'lines+markers',{name:'Season '+(s+1)}),path([t[0],t.at(-1)],[mean,mean]))
      }
      return result(traces)
    }
    case 'spiral':
      if (n<4||!index(x[0])||x[0]<2||!x.every(s=>s===x[0])||n<2*x[0]) return null
      return result([path(ids.map(i=>i*Math.cos(i*2*Math.PI/x[0])),ids.map(i=>i*Math.sin(i*2*Math.PI/x[0])),
        'lines+markers',{marker:{color:y,showscale:true,size:10},text:y.map(String)})],{yaxis:{scaleanchor:'x'}})
    case 'stemLeaf': {
      if (!x.every(v=>Number.isInteger(v)&&v>=0&&v<=999)) return null
      const stems=unique(x.map(v=>Math.floor(v/10)))
      return one('table',{header:{values:['Stem × 10','Leaves']},cells:{values:[stems,
        stems.map(k=>x.filter(v=>Math.floor(v/10)===k).sort((a,b)=>a-b).map(v=>v%10).join(' '))]}})
    }
    case 'alluvial': {
      if (rows.some(r=>!index(r[0])||!index(r[1])||!index(r[2])||r[3]<=0)) return null
      const names=[...new Set(rows.flatMap(([a,b,c])=>['A'+a,'B'+b,'C'+c]))]
      const source=[],target=[],value=[]
      for (const [a,b,c,size] of rows) {
        source.push(names.indexOf('A'+a),names.indexOf('B'+b))
        target.push(names.indexOf('B'+b),names.indexOf('C'+c))
        value.push(size,size)
      }
      return one('sankey',{node:{label:names},link:{source,target,value}})
    }
    case 'marimekko': {
      if (rows.some(([a,b])=>a<0||b<0||a+b<=0)) return null
      let position=0
      const widths=rows.map(([a,b])=>a+b)
      const centers=widths.map(size=>{position+=size;return position-size/2})
      return result(cols.map((a,i)=>trace('bar',{name:'AB'[i],x:centers,
        width:widths,y:a.map((v,k)=>v/widths[k])})),{barmode:'stack'})
    }
    case 'timeline':
      if (!ordered(x)||n<2) return null
      return result([path(x,x.map(()=>0),'lines+markers',{text:ids.map(i=>'Event '+i),mode:'lines+markers+text',textposition:'top center'})],
        {yaxis:{visible:false}})
    case 'renko': case 'pointFigure': {
      // Close prices anchored to the first observation. Work in integer box coordinates.
      if (y[0]<=0||!y.every(v=>v===y[0])||!x.every(p=>p>0)) return null
      const bricks=[], signs=[]
      let level=0, direction=0, column=0
      for (const price of x) {
        const delta=(price-x[0])/y[0]-level
        const step=Math.sign(delta)
        const reverse=direction && step!==direction
        const boxes=Math.floor(Math.abs(delta))
        if (!boxes || reverse && boxes<(kind==='renko'?2:3)) continue
        if (boxes+bricks.length>512) return null
        if (reverse) column++
        if (reverse && kind==='renko') level+=step
        for (let i=reverse && kind==='renko'?1:0;i<boxes;i++) {
          level+=step
          bricks.push([column,x[0]+level*y[0]])
          signs.push(step)
        }
        direction=step
      }
      if (!bricks.length) return null
      if (kind==='renko') return one('bar',{x:bricks.map((_,i)=>i),base:bricks.map((r,i)=>r[1]-signs[i]*y[0]),
        y:signs.map(s=>s*y[0]),width:.94,marker:{color:signs}},{yaxis:{scaleanchor:'x',scaleratio:1/y[0]}})
      return result([path(bricks.map(r=>r[0]),bricks.map(r=>r[1]),'markers',
        {marker:{symbol:signs.map(s=>s>0?'x':'circle-open'),size:10}})])
    }
    case 'points3d': case 'line3d':
      return n<2?null:one('scatter3d',{x,y,z,mode:kind==='line3d'?'lines':'markers'})
    case 'mesh':
      if (n%3 || rows.some(([a,b,c],i)=>{
        if (i%3) return false
        const [d,e,f]=rows[i+1], [g,h,j]=rows[i+2]
        return !Math.hypot((e-b)*(j-c)-(f-c)*(h-b),(f-c)*(g-a)-(d-a)*(j-c),(d-a)*(h-b)-(e-b)*(g-a))
      })) return null
      return one('mesh3d',{x,y,z,...Object.fromEntries(['i','j','k'].map((key,i)=>
        [key,Array.from({length:n/3},(_,p)=>3*p+i)]))})
    case 'surface': case 'contour': case 'spectrogram': {
      const axes = grid(rows,2)
      if (!axes || !extent(z) || kind==='spectrogram' && rows.some(([t,f,p])=>t<0||f<0||p<0)) return null
      const [a,b] = axes
      const values = new Map(rows.map(([i,j,k])=>[i+':'+j,k]))
      return one(kind==='spectrogram'?'heatmap':kind,{x:a,y:b,z:b.map(j=>a.map(i=>values.get(i+':'+j)))})
    }
    case 'iso': case 'volume3d': case 'slice': case 'streamtube': {
      const axes = grid(rows,3)
      if (!axes) return null
      rows.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2])
      const [x,y,z,value,v,w] = cols.map((_,i)=>rows.map(r=>r[i]))
      if (kind==='streamtube') {
        if (!rows.every(r=>Math.hypot(...r.slice(3))>1e-6)) return null
        return one('streamtube',{x,y,z,u:value,v,w,maxdisplayed:300,
          starts:{x:[x[0]+extent(x)*.1],y:[Math.min(...y)+extent(y)/2],z:[Math.min(...z)+extent(z)/2]}})
      }
      if (!extent(value)) return null
      const mid = Math.min(...value)+extent(value)/2
      const props = {x,y,z,value,isomin:Math.min(...value),isomax:Math.max(...value)}
      if (kind==='volume3d') return one('volume',{...props,opacity:.2,surface:{count:10}})
      if (kind==='slice') return one('isosurface',{...props,surface:{show:false},
        caps:{x:{show:false},y:{show:false},z:{show:false}},
        slices:{z:{show:true,locations:[axes[2][Math.floor(axes[2].length/2)]]}}})
      return one('isosurface',{...props,isomin:mid,isomax:mid,surface:{count:1},
        caps:{x:{show:false},y:{show:false},z:{show:false}}})
    }
    case 'cone': return rows.some(r=>Math.hypot(...r.slice(3))>0)?one('cone',{x,y,z,u,v,w}):null
    case 'quiver': {
      if (rows.some(([, ,a,b])=>!a&&!b)) return null
      const a=[],b=[]
      for (const [i,j,p,q] of rows) {
        a.push(i,i+p,null,i+.8*p+.1*q,i+p,i+.8*p-.1*q,null)
        b.push(j,j+q,null,j+.8*q-.1*p,j+q,j+.8*q+.1*p,null)
      }
      return result([path(a,b)],{yaxis:{scaleanchor:'x'}})
    }
    case 'complex': return result([path(x,y,'markers')],{xaxis:{title:{text:'Re'}},yaxis:{title:{text:'Im'},scaleanchor:'x'}})
    case 'density': return n>=4&&extent(x)&&extent(y)?one('histogram2d',{x,y,histnorm:'probability density'}):null
    case 'ternary': return rows.every(r=>Math.min(...r)>=0&&r.some(Boolean))?
      one('scatterternary',{a:x,b:y,c:z,mode:'markers'}):null
    case 'splom': return n<2?null:one('splom',{dimensions:cols.map((values,i)=>({label:'ABC'[i],values}))})
    case 'marginal': return result([path(x,y,'markers'),trace('histogram',{x,yaxis:'y2'}),
      trace('histogram',{y,xaxis:'x2'})],{xaxis:{domain:[0,.75]},yaxis:{domain:[0,.75]},
        yaxis2:{domain:[.8,1],anchor:'x'},xaxis2:{domain:[.8,1],anchor:'y'}})
    case 'correlation': {
      if (cols.some(a=>!extent(a))) return null
      const centered=cols.map(a=>{const mean=a.reduce((s,v)=>s+v,0)/n;return a.map(v=>v-mean)})
      const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
      return one('heatmap',{z:centered.map(a=>centered.map(b=>dot(a,b)/Math.sqrt(dot(a,a)*dot(b,b)))),
        zmin:-1,zmax:1,x:['a','b','c'],y:['a','b','c']})
    }
    case 'violin': case 'raincloud':
      if (!extent(x)||n<3) return null
      return one('violin',{y:x,...(kind==='raincloud'?{side:'positive',points:'all',pointpos:-.5,box:{visible:true}}:{})})
    case 'ridge': {
      const groups=unique(x)
      if (!x.every(index)||groups.length<2||groups.length>12) return null
      const sets=groups.map(k=>rows.filter(r=>r[0]===k).map(r=>r[1]))
      if (sets.some(a=>a.length<3||!extent(a))) return null
      return result(sets.map((a,i)=>trace('violin',{x:a,name:String(groups[i]),side:'positive',
        orientation:'h',width:2,points:false})),{violinmode:'overlay'})
    }
    case 'strip': return result([path(x,ids.map(i=>(i*17%29)/29),'markers')],{yaxis:{visible:false}})
    case 'rug': return result([path(x,x.map(()=>0),'markers',{marker:{symbol:'line-ns',size:16,line:{width:2}}})],{yaxis:{visible:false}})
    case 'forest': return rows.every(([l,m,h])=>l<=m&&m<=h)?
      result([path(y,ids,'markers',{error_x:{type:'data',symmetric:false,array:z.map((h,i)=>h-y[i]),
        arrayminus:x.map((l,i)=>y[i]-l)}})]):null
    case 'errors': return z.every(d=>d>=0)?result([path(x,y,'markers',{error_y:{type:'data',array:z}})]):null
    case 'ohlc': return ordered(x)&&rows.every(([,o,h,l,c])=>l<=Math.min(o,c)&&h>=Math.max(o,c))?
      one('ohlc',{x,open:y,high:z,low:u,close:v},{xaxis:{rangeslider:{visible:false}}}):null
    case 'waterfall': return one('waterfall',{x:ids,y:x,measure:x.map(()=>'relative')})
    case 'bullet': return n===1&&x[0]>=0&&y[0]>=0&&Math.max(x[0],y[0])<=z[0]&&z[0]>0?
      one('indicator',{mode:'gauge',value:x[0],gauge:{shape:'bullet',axis:{range:[0,z[0]]},threshold:{value:y[0],line:{width:3}}}}):null
    case 'lollipop': case 'dumbbell': {
      const start = y??x.map(()=>0)
      return result([path(x.flatMap((d,i)=>[start[i],d,null]),ids.flatMap(i=>[i,i,null])),
        path(x,ids,'markers'),...(y?[path(y,ids,'markers')]:[])])
    }
    case 'range': case 'gantt': case 'interval': case 'swimlane':
      if (!rows.every(([a,b,l])=>b>a && (l===undefined||index(l)))) return null
      if (kind==='range') return one('bar',{x:ids,y:y.map((d,i)=>d-x[i]),base:x})
      if (kind==='interval') return result([path(x.flatMap((d,i)=>[d,y[i],null]),
        z.flatMap(d=>[d,d,null]),'lines+markers')])
      if (kind==='swimlane') {
        if (unique(z).length<2) return null
        return result(unique(z).map(lane=>{
          const group=rows.filter(r=>r[2]===lane)
          return trace('bar',{orientation:'h',name:'Lane '+lane,y:group.map(()=>String(lane)),base:group.map(r=>r[0]),
            x:group.map(r=>r[1]-r[0])})
        }),{barmode:'overlay',yaxis:{type:'category'}})
      }
      return one('bar',{y:ids.map(i=>'Task '+i),x:y.map((d,i)=>d-x[i]),base:x,orientation:'h'})
    case 'latency':
      if (rows.some(r=>r.some(d=>d<0))) return null
      return result([trace('bar',{orientation:'h',x,y:ids,marker:{color:'rgba(0,0,0,0)'}}),
        ...[y,z,u].map((a,i)=>trace('bar',{orientation:'h',x:a,y:ids,name:['DNS','Connect','Response'][i]}))],{barmode:'stack'})
    case 'event': return y.every(index)?result([path(x,y,'markers',{marker:{symbol:'line-ns',line:{width:2},size:14}})]):null
    case 'cohort': {
      if (rows.some(([i,j,d])=>!index(i)||!index(j)||!Number.isInteger(d)||d<0)||new Set(rows.map(r=>r.slice(0,2).join())).size!==n) return null
      const groups=unique(x), periods=unique(y)
      const matrix=groups.map(i=>periods.map(j=>rows.find(r=>r[0]===i&&r[1]===j)?.[2]??null))
      if (periods[0]!==0||matrix.some(a=>!a[0]||a.some(d=>d>a[0]))) return null
      return one('heatmap',{x:periods,y:groups,z:matrix.map(a=>a.map(d=>d===null?null:d/a[0])),zmin:0,zmax:1})
    }
    case 'band': case 'fan':
      if (!ordered(x)||n<2||rows.some(r=>r.slice(2).some((d,i)=>d<r[i+1]))) return null
      return result(cols.slice(1).map((a,i)=>path(x,a,'lines',{fill:i?'tonexty':'none',
        name:shapes[kind].split(' ')[i+1],fillcolor:i===2||i===3?'rgba(64,128,192,.35)':'rgba(64,128,192,.12)'})))
    case 'icicle':
      if (x[0]!==-1||rows.some(([p,d],i)=>i&&(!index(p)||p>=i)||d<0)) return null
      return one('icicle',{labels:ids.map(String),parents:x.map(i=>i<0?'':String(i+1)),values:y})
    case 'waffle': {
      if (x.some(d=>!Number.isInteger(d)||d<0)||x.reduce((a,b)=>a+b,0)!==100) return null
      return one('heatmap',{z:Array.from({length:10},(_,i)=>x.flatMap((v,k)=>Array(v).fill(k)).slice(i*10,i*10+10)),
        xgap:2,ygap:2,showscale:false},{yaxis:{scaleanchor:'x'}})
    }
    case 'parallelSets': return rows.every(r=>r.every(index))?
      one('parcats',{dimensions:cols.map((values,i)=>({label:'ABC'[i],values}))}):null
    case 'bipartite': case 'arc': {
      if (!rows.every(([a,b])=>index(a)&&index(b)&&(kind==='bipartite'||a!==b))) return null
      const links = rows.map(([a,b])=>kind==='arc'?{type:'path',path:'M '+a+',0 Q '+(a+b)/2+','+Math.abs(a-b)+' '+b+',0'}:
        {type:'line',x0:0,y0:a,x1:1,y1:b})
      return result([kind==='arc'?path(unique([...x,...y]),unique([...x,...y]).map(()=>0),'markers'):
        path([...x.map(()=>0),...y.map(()=>1)],[...x,...y],'markers')],{shapes:links,...(kind==='arc'?{yaxis:{range:[-1,Math.max(...x,...y)+1]}}:{})})
    }
    default:return null
  }
}
