import { createSpecStreamCompiler } from '@json-render/core'
import { A2uiMessageSchema } from '@a2ui/web_core/v0_9'
import { createStreamingParser } from '@openuidev/lang-core'
import { textCard, textSurface, openText } from '@markflowjs/core/adapters'

const card = textCard(createSpecStreamCompiler)
const send = (op,path,value) => card.push(JSON.stringify({op,path,value})+'\n')
send('add','/root','card')
send('add','/elements/card',{type:'Text',props:{text:'A1'},children:[]})
send('replace','/elements/card/props/text','B4')
send('replace','/unknown','ignored')
console.log(card.push('{"op":"replace"'))
card.close()

const surfaceId = 'gate'
const catalogId = 'https://a2ui.org/specification/v0_9/basic_catalog.json'
const panel = textSurface(surfaceId,catalogId)
function update(kind, fields) {
  return panel.update(A2uiMessageSchema.parse({
    version:'v0.9.1',[kind]:{surfaceId,...fields}
  }))
}
update('createSurface',{catalogId})
console.log(update('updateComponents',{components:[{id:'root',component:'Text',text:'Waiting'}]}))
update('updateComponents',{components:[{id:'root',component:'Text',text:{path:'/label'}}]})
const change = value => update('updateDataModel',{path:'/label',value})
console.log(change('A1'), change('B4'))
update('deleteSurface',{})
console.log(change('C7'))

for (const statement of ['root = Text("B4")\n','root = Buy("B4")\n']) {
  console.log(openText(statement,createStreamingParser) ?? 'Unsupported')
}
