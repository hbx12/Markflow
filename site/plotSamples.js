export function tuples(kind) {
  const line = Array.from({length:24},(_,i)=>[i,Math.sin(i*.4),Math.cos(i*.4)])
  const grid = [-1,0,1].flatMap(x=>[-1,0,1].map(y=>[x,y]))
  switch (kind) {
    case 'calendar':return line.map(([i,v])=>[20000+i,v])
    case 'spiral':case 'seasonal':return line.map(([,v])=>[8,v])
    case 'stemLeaf':return [[10],[11],[14],[24],[26],[31]]
    case 'alluvial':return [[0,0,1,5],[0,1,1,2],[1,1,0,8]]
    case 'marimekko':return [[3,5],[2,1],[8,4]]
    case 'renko':case 'pointFigure':return [20,24,23,19,22].map(p=>[p,1])
    case 'timeline':return [[2],[5],[8],[12]]
    case 'points3d': case 'line3d': return line
    case 'surface': case 'contour': return grid.map(([x,y])=>[x,y,x*x-y*y])
    case 'mesh': return [[0,0,0],[1,0,1],[1,1,0],[0,0,0],[1,1,0],[0,1,1]]
    case 'iso': case 'volume3d': case 'slice': case 'streamtube':
      return grid.flatMap(([x,y])=>[-1,0,1].map(z=>kind==='streamtube'?[x,y,z,1+x*.4,y*.25,z*.25]:[x,y,z,x*x+y*y+z*z]))
    case 'cone': return grid.map(([x,y])=>[x,y,0,-y,x,1])
    case 'quiver': return grid.map(([x,y])=>[x,y,.5,.3*x])
    case 'spectrogram':return grid.map(([x,y])=>[x+1,100*(y+1),5+x+y*y])
    case 'complex': case 'marginal':case 'density':return line.map(([,a,b])=>[a,b])
    case 'splom': case 'correlation':return line
    case 'ternary':case 'parallelSets':return [[1,0,1],[2,2,1],[1,3,2],[2,0,1]]
    case 'violin':case 'raincloud':case 'strip':case 'rug':return line.map(([,a])=>[a])
    case 'ridge':return line.map(([i,a])=>[i%3,a+i%3])
    case 'forest':return [[1,3,5],[2,4,7],[1,2,3]]
    case 'errors':return [[1,3,1],[2,4,2],[3,2,1]]
    case 'ohlc':return [[1,4,6,2,5],[2,5,7,3,4],[3,4,9,1,7]]
    case 'waterfall':return [[5],[-2],[3],[-1]]
    case 'bullet':return [[60,80,100]]
    case 'lollipop':return [[2],[7],[4]]
    case 'range':case 'gantt':case 'dumbbell':return [[1,5],[2,8],[6,11]]
    case 'interval':case 'swimlane':return [[1,4,0],[3,8,1],[5,10,0]]
    case 'event':return [[1,1],[4,2],[3,1],[6,1]]
    case 'latency':return [[0,2,3,6],[2,1,1,5],[5,1,2,4]]
    case 'cohort':return [[1,0,50],[1,1,39],[1,2,31],[2,0,40],[2,1,30]]
    case 'band': return line.map(([i,v])=>[i,v-.5,v,v+.5])
    case 'fan':return line.map(([i,v])=>[i,v-i*.1,v-i*.05,v,v+i*.05,v+i*.1])
    case 'icicle':return [[-1,0],[0,0],[0,4],[1,5],[1,2]]
    case 'waffle':return [[40],[25],[35]]
    case 'arc':case 'bipartite':return [[0,2],[1,3],[0,3],[2,1]]
    default:throw Error(kind)
  }
}
