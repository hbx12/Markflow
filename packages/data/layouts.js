// Trusted D3 and d3-hexbin functions are supplied by the host. Output viewBox: 0 0 400 240.
const shapes = {
  streamgraph:'a b c',horizon:'value',swarm:'value',hexbin:'x y',
  packing:'parent weight',flame:'parent samples',dendrogram:'parent height',
  mosaic:'a b',venn:'a b overlap',upset:'a b c',
  chord:'from to weight',bundle:'from to',hive:'from to',
  geoHeat:'longitude latitude',geoHex:'longitude latitude',isoline:'longitude latitude scalar',
  cartogram:'west south east north weight',tileMap:'column row value',
  streamlines:'x y u v'
}
export function layoutRegistry() {
  return Object.entries(shapes).map(([kind,fields])=>({kind,fields:fields.split(' ')}))
}
const validIndex = n=>Number.isInteger(n)&&n>=0&&n<32
const grid = a=>[...new Set(a)].sort((a,b)=>a-b)
const regular = a=>a.length>=2 && a.every((v,i)=>!i||v-a[i-1]===a[1]-a[0])
const polar = (angle,r)=>[200+r*Math.cos(angle),120+r*Math.sin(angle)]
const geo = ([lon,lat])=>[200+lon,120-lat]
const earth = ([a,b])=>Math.abs(a)<=180 && Math.abs(b)<=90

// Fit the distance between two circles to a requested intersection area.
function separation(a,b,overlap) {
  let lo=Math.abs(a-b),hi=a+b
  for (let i=0;i<48;i++) {
    const d=(lo+hi)/2
    const cap=(r,s)=>{
      const angle=Math.acos(Math.max(-1,Math.min(1,(d*d+r*r-s*s)/(2*d*r))))
      return r*r*(angle-Math.cos(angle)*Math.sin(angle))
    }
    if (cap(a,b)+cap(b,a)>overlap) lo=d
    else hi=d
  }
  return (lo+hi)/2
}

export function layoutMarks(d, input, kind) {
  if (typeof kind!=='string'||!Object.hasOwn(shapes,kind)||!Array.isArray(input)||
      !input.length||input.length>128) return null
  const width=shapes[kind].split(' ').length
  if (![...input].every(r=>Array.isArray(r)&&r.length===width&&[...r].every(v=>Number.isFinite(v)&&Math.abs(v)<=1e6)))
    return null
  const rows=input.map(r=>[...r]), n=rows.length
  const x=rows.map(r=>r[0]),y=rows.map(r=>r[1])
  const output=[]
  const add=(path,tone,label,filled=true)=>output.push({path,tone,filled,label:String(label)})
  const circle=(x,y,r)=>{const p=d.path();p.arc(x,y,r,0,2*Math.PI);return p.toString()}
  const rect=(x,y,w,h)=>{const p=d.path();p.rect(x,y,w,h);return p.toString()}
  const scale=(a,start,end)=>d.scaleLinear().domain(d.extent(a)).range([start,end])
  const time=scale([0,n-1],12,388)
  if (kind==='streamgraph') {
    if (n<2||rows.some(r=>Math.min(...r)<0)||[0,1,2].some(i=>!rows.some(r=>r[i]))) return null
    const bands=d.stack().keys([0,1,2]).offset(d.stackOffsetWiggle)(rows)
    const sy=scale(bands.flat(2),226,12)
    bands.forEach((band,i)=>add(d.area().x((_,j)=>time(j)).y0(r=>sy(r[0])).y1(r=>sy(r[1]))(band),i/2,i))
  } else if (kind==='horizon') {
    const max=Math.max(...x.map(Math.abs))
    if (n<2||!max) return null
    for (const sign of [-1,1]) for (let k=0;k<3;k++) {
      const layer=x.map(v=>Math.min(1,Math.max(0,sign*v*3/max-k)))
      if (layer.some(Boolean)) add(d.area().x((_,j)=>time(j)).y0(220).y1(v=>220-200*v)(layer),
        sign<0?.3-k*.15:.7+k*.15,sign*(k+1))
    }
  } else if (kind==='swarm') {
    const sx=scale(x,10,390), placed=[]
    for (const v of [...x].sort((a,b)=>a-b)) {
      const a=sx(v)
      const b=[0,...placed.flatMap(([i,j])=>{
        if (Math.abs(i-a)>=9) return []
        const h=Math.sqrt(81-(i-a)**2)
        return [j+h,j-h]
      })].sort((a,b)=>Math.abs(a)-Math.abs(b)).find(b=>placed.every(([i,j])=>Math.hypot(i-a,j-b)>8.999))
      if (!(Math.abs(b)<=110)) return null
      placed.push([a,b])
      add(circle(a,120+b,4),.5,v)
    }
  } else if (['geoHeat','geoHex','hexbin'].includes(kind)) {
    if (kind!=='hexbin'&&!rows.every(earth)) return null
    const a=scale(x,24,376),b=scale(y,216,24)
    const points=kind==='hexbin'?rows.map(([i,j])=>[a(i),b(j)]):rows.map(geo)
    if (kind==='geoHeat') {
      const layers=d.contourDensity().size([400,240]).bandwidth(15).thresholds(8)(points)
      layers.forEach((layer,i)=>add(d.geoPath()(layer),i/layers.length,layer.value))
    } else {
      const hex=d.hexbin().radius(12)
      const bins=hex(points),max=Math.max(...bins.map(b=>b.length))
      bins.forEach(bin=>add('M'+bin.x+','+bin.y+hex.hexagon(),bin.length/max,bin.length))
    }
  } else if (['packing','flame','dendrogram'].includes(kind)) {
    if (x[0]!==-1||n<3||rows.some(([p,w],i)=>i&&(!validIndex(p)||p>=i)||w<0)) return null
    const root=d.stratify().id((_,i)=>String(i)).parentId(r=>r[0]<0?null:String(r[0]))(rows)
    if (root.height>12) return null
    if (kind==='dendrogram') {
      if (root.descendants().some(node=>node.children?
        node.children.length<2||node.children.some(child=>child.data[1]>=node.data[1]):node.data[1]!==0)) return null
      d.cluster().size([380,210])(root)
      root.each(node=>{
        if (!node.parent) return
        const py=node=>225-210*node.data[1]/y[0]
        add(d.line()([[10+node.x,py(node)],[10+node.x,py(node.parent)],[10+node.parent.x,py(node.parent)]]),.5,node.id,false)
      })
    } else {
      if (root.leaves().some(node=>!node.data[1])) return null
      root.sum(r=>r[1])
      if (kind==='packing') {
        if (root.descendants().some(node=>node.children&&node.data[1])) return null
        d.pack().size([400,240]).padding(3)(root)
        root.each(node=>add(circle(node.x,node.y,node.r),node.depth/4,node.id,!node.children))
      } else {
        d.partition().size([396,236])(root)
        root.each(node=>add(rect(node.x0+2,238-node.y1,node.x1-node.x0,node.y1-node.y0),
          node.depth/(root.height+1),node.id+' '+node.value))
      }
    }
  } else if (kind==='mosaic') {
    if (rows.some(([a,b])=>a<0||b<0||!a&&!b)||!d.sum(x)||!d.sum(y)) return null
    const totals=[d.sum(x),d.sum(y)]
    let left=4
    for (const [i,total] of totals.entries()) {
      const width=392*total/d.sum(totals)
      let top=4
      rows.forEach((r,j)=>{
        const height=232*r[i]/total
        if (height) add(rect(left,top,width,height),j/n,j+':'+r[i])
        top+=height
      })
      left+=width
    }
  } else if (kind==='venn') {
    const [a,b,v]=rows[0]
    if (n!==1||v<=0||v>=Math.min(a,b)) return null
    const r=Math.sqrt(a/Math.PI),s=Math.sqrt(b/Math.PI)
    const distance=separation(r,s,v),k=Math.min(380/(r+s+distance),110/Math.max(r,s))
    add(circle(10+r*k,120,r*k),0,a)
    add(circle(10+(r+distance)*k,120,s*k),1,b)
  } else if (kind==='upset') {
    if (!rows.every(r=>r.every(v=>v===0||v===1)&&r.some(Boolean))) return null
    const sets=d.rollups(rows,r=>r.length,r=>r.join('')).sort((a,b)=>b[1]-a[1])
    sets.forEach(([mask,count],i)=>{
      const x=28+i*54
      const height=126*count/sets[0][1]
      add(rect(x-18,136-height,36,height),.5,mask+': '+count)
      const points=[...mask].flatMap((bit,j)=>bit==='1'?[[x,158+j*30]]:[])
      if (points.length>1) add(d.line()(points),.6,mask,false)
      points.forEach(([x,y])=>add(circle(x,y,7),.8,mask))
    })
  } else if (['chord','hive','bundle'].includes(kind)) {
    if (rows.some(([a,b,w])=>!validIndex(a)||!validIndex(b)||a===b||kind==='chord'&&w<=0)) return null
    const ids=grid([...x,...y])
    if (kind==='chord') {
      const matrix=ids.map(()=>ids.map(()=>0))
      for (const [a,b,w] of rows) matrix[ids.indexOf(a)][ids.indexOf(b)]+=w
      const chords=d.chordDirected().padAngle(.04)(matrix)
      const context=d.path()
      // Offset the D3 arc commands before serialization.
      const shifted={
        moveTo:(x,y)=>context.moveTo(x+200,y+120),lineTo:(x,y)=>context.lineTo(x+200,y+120),
        arc:(x,y,...args)=>context.arc(x+200,y+120,...args),
        quadraticCurveTo:(x,y,a,b)=>context.quadraticCurveTo(x+200,y+120,a+200,b+120),
        closePath:()=>context.closePath()
      }
      const ribbon=d.ribbonArrow().radius(104).context(shifted)
      chords.forEach(c=>ribbon(c))
      add(context.toString(),.4,'Links')
      chords.groups.forEach(g=>{
        const p=d.path()
        p.arc(200,120,110,g.startAngle-Math.PI/2,g.endAngle-Math.PI/2)
        add(p.toString(),g.index/ids.length,ids[g.index],false)
      })
    } else if (kind==='bundle') {
      const tree=d.hierarchy({children:d.groups(ids,i=>Math.floor(i/4)).map(([,group])=>({children:group.map(id=>({id}))}))})
      d.cluster().size([Math.PI*2,108])(tree)
      const leaves=new Map(tree.leaves().map(l=>[l.data.id,l]))
      const curve=d.line().curve(d.curveBundle.beta(.85))
      for (const [a,b] of rows) add(curve(leaves.get(a).path(leaves.get(b)).map(l=>polar(l.x,l.y))),.5,a+'→'+b,false)
    } else {
      const angle=i=>(i%3)*Math.PI*2/3
      const point=i=>polar(angle(i),24+Math.floor(i/3)*8)
      for (let i=0;i<3;i++) add(d.line()([[200,120],polar(angle(i),110)]),.2,i,false)
      for (const [a,b] of rows) {
        if (a%3===b%3) return null
        const p=d.path()
        p.moveTo(...point(a))
        p.quadraticCurveTo(200,120,...point(b))
        add(p.toString(),.7,a+'→'+b,false)
      }
      for (const id of ids) add(circle(...point(id),3),.8,id)
    }
  } else if (kind==='cartogram') {
    // Area proportional to weight inside non-overlapping host-provided region bounds.
    if (rows.some(([l,b,r,t,v],i)=>!earth([l,b])||!earth([r,t])||l>=r||b>=t||v<=0||
      rows.slice(0,i).some(([a,c,e,f])=>l<e&&r>a&&b<f&&t>c))) return null
    const ratio=Math.min(...rows.map(([l,b,r,t,v])=>(r-l)*(t-b)/v))
    rows.forEach(([l,b,r,t,v])=>{
      const factor=Math.sqrt(v*ratio/((r-l)*(t-b)))
      const [a,c]=geo([(l+r)/2,(b+t)/2])
      const w=(r-l)*factor,h=(t-b)*factor
      add(rect(a-w/2,c-h/2,w,h),.6,v)
    })
  } else if (kind==='tileMap') {
    if (!x.every(validIndex)||!y.every(validIndex)||new Set(rows.map(r=>r.slice(0,2).join())).size!==n) return null
    const side=Math.min(390/(d.max(x)+1),230/(d.max(y)+1))
    const color=scale(rows.map(r=>r[2]),0,1)
    for (const [a,b,v] of rows) add(rect(5+a*side,5+b*side,side,side),color(v),v)
  } else {
    const xs=grid(x),ys=grid(y)
    if (xs.length*ys.length!==n||!regular(xs)||!regular(ys)||
        new Set(rows.map(r=>r.slice(0,2).join())).size!==n) return null
    rows.sort((a,b)=>a[1]-b[1]||a[0]-b[0])
    if (kind==='isoline') {
      if (!rows.every(earth)) return null
      const shapes=d.contours().size([xs.length,ys.length]).thresholds(7)(rows.map(r=>r[2]))
      const project=d.geoTransform({point(a,b){
        this.stream.point(200+xs[0]+(a-.5)*(xs[1]-xs[0]),120-ys[0]-(b-.5)*(ys[1]-ys[0]))
      }})
      const draw=d.geoPath(project)
      shapes.forEach((shape,i)=>{const line=draw(shape);if (line) add(line,i/shapes.length,shape.value,false)})
    } else {
      // Fixed small steps through a bilinearly interpolated vector field.
      const nx=xs.length,ny=ys.length
      for (let seed=1;seed<=8;seed++) {
        let a=.1,b=(ny-1)*seed/9
        const points=[]
        for (let j=0;j<240&&a>=0&&a<nx-1&&b>=0&&b<ny-1;j++) {
          points.push([10+380*a/(nx-1),230-220*b/(ny-1)])
          const i=Math.floor(a),k=Math.floor(b),s=a-i,t=b-k
          const at=c=>(1-t)*((1-s)*rows[k*nx+i][c]+s*rows[k*nx+i+1][c])+
            t*((1-s)*rows[(k+1)*nx+i][c]+s*rows[(k+1)*nx+i+1][c])
          const u=at(2)/(xs[1]-xs[0]),v=at(3)/(ys[1]-ys[0]),speed=Math.hypot(u,v)
          if (!speed) break
          a+=.06*u/speed
          b+=.06*v/speed
        }
        if (points.length>1) add(d.line()(points),seed/9,seed,false)
      }
    }
  }
  return output.length && output.every(m=>m.path && !/NaN|Infinity/.test(m.path))?output:null
}
