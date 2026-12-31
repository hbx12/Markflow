// Four synthetic regions. Never fetch basemaps from user input.
export const region = {type:'FeatureCollection',features:Array.from({length:4},(_,i)=>{
  const x=40+5*(i%2), y=20+5*Math.floor(i/2)
  return {type:'Feature',properties:{name:'R'+i},
    geometry:{type:'Polygon',coordinates:[[[x,y],[x+5,y],[x+5,y+5],[x,y+5],[x,y]]]}}
})}

export function sample(kind,fields) {
  return Array.from({length:kind==='gauge'?1:kind==='bollinger'?26:4},(_,i)=>{
    const value = [2,5,3,6][i%4]
    const data = {a:value,b:6-i,c:i+2,value,time:i+1,x:i,y:value,size:value,
      low:10*i,high:10*i+10,q1:i*10+1,median:i*10+3,q3:i*10+8,center:10*i+4,
      open:i*10+2,close:i*10+value,count:value,years:i+1,rate:2+i/2,volume:value,
      price:kind==='depth'?i+10:value,bid:i<2?value:0,ask:i>=2?value:0,
      from:[0,0,1,2][i],to:[1,2,3,3][i],parent:[-1,0,0,1][i],
      amount:value,unitsPerDot:100,lon:41+i,lat:22+i,endLon:48,endLat:24+i}
    if (kind==='clusters' && i===1) Object.assign(data,{lon:41.2,lat:22.2})
    if (kind==='diverging') data.value-=4
    if (kind==='bollinger') data.price=100+i+value
    if (kind==='bump') Object.assign(data,{a:i%3+1,b:(i+1)%3+1,c:(i+2)%3+1})
    Object.assign(data,{event:i%2,angle:i*75,radius:value})
    if (kind==='sunburst' && i<2) data.value=0
    if (kind==='control') Object.assign(data,{low:1,center:4,high:7})
    return {id:'R'+i,...Object.fromEntries(fields.map(k=>[k,data[k]]))}
  })
}
