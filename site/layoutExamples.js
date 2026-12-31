import * as d3 from 'd3'
import {hexbin} from 'd3-hexbin'
export const engine = {...d3,hexbin}
const grid = d3.cross(d3.range(-3,4),d3.range(-3,4))
export function layoutInput(kind) {
  switch (kind) {
    case 'streamgraph': return d3.range(32).map(i=>[2+Math.sin(i),3+Math.cos(i/3),2+Math.sin(i/5)])
    case 'horizon': return d3.range(60).map(i=>[Math.sin(i*.3)*i])
    case 'swarm': return d3.range(48).map(i=>[Math.round(Math.sin(i)*6)])
    case 'hexbin':case 'geoHex':case 'geoHeat': return d3.range(96).map(i=>[
      (i%3-1)*80+Math.sin(i)*20, Math.cos(i*.64)*30+Math.sin(i)*12])
    case 'packing': case 'flame':return [[-1,0],[0,0],[0,4],[1,2],[1,6]]
    case 'dendrogram':return [[-1,10],[0,5],[0,0],[1,0],[1,0]]
    case 'mosaic':return [[1,5],[5,4],[2,1]]
    case 'venn':return [[10,8,3]]
    case 'upset':return [[1,1,0],[1,0,1],[1,1,0],[1,1,1],[0,1,0]]
    case 'chord':return [[0,1,5],[1,2,2],[2,0,4],[1,0,1]]
    case 'bundle':return [[0,4],[1,5],[2,8],[4,8],[5,9],[0,9]]
    case 'hive':return [[0,4],[3,8],[1,6],[5,7],[12,13],[21,20]]
    case 'cartogram':return [[-140,0,-60,80,3],[-60,0,30,80,8],[-140,-80,-60,0,6],[-60,-80,30,0,2]]
    case 'tileMap':return [[1,0,3],[0,1,7],[1,1,5],[2,1,1],[1,2,2]]
    case 'isoline':return grid.map(([x,y])=>[x*30,y*20,18-x*x-y*y])
    case 'streamlines':return grid.map(([x,y])=>[x,y,1,.5*Math.sin(x)])
    default:throw Error(kind)
  }
}
