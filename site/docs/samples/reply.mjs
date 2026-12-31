import { createDocument, applyInput } from '@markflowjs/core'
import { mountMarkdown as attach } from '@markflowjs/core/dom'

const main = document.querySelector('main')
const target = document.createElement('article')
const status = document.createElement('output')
const draw = attach(target)
const parts = [
  '## Gate B4\n\nالبوابة **مفتوحة** · `MF 204`\n\n',
  '- [Board](https://example.org/)\n- [Blocked](javascript:void)\n\n> *Ready*\n\n',
  '| Gate | Count |\n| --- | ---: |\n| B4 | 3 |\n\n',
  '~~~js\nconst x = 2',
  '\n~~~\n\n<img src="/blocked">\n\n![Map](/blocked)'
]
let doc, generation = 0, index, timer
function send(id, kind, text) {
  doc = applyInput(doc,{...id,seq:doc.seq+1,kind,text})
  draw(doc)
  status.textContent = doc.phase
}
function replay() {
  clearTimeout(timer)
  const id = {messageId:'reply',generation:++generation}
  doc = createDocument(id)
  index = 0
  function tick() {
    if (doc.generation !== id.generation || doc.phase !== 'streaming') return
    if (index === parts.length) return send(id,'finish')
    send(id,'append',parts[index++])
    timer = setTimeout(tick,500)
  }
  tick()
}
function cancel() {
  clearTimeout(timer)
  send({messageId:'reply',generation},'cancel')
}
for (const [label,handler] of [['Replay',replay],['Cancel',cancel]]) {
  const button = document.createElement('button')
  button.textContent = label
  button.onclick = handler
  main.append(button)
}
main.append(status,target)
replay()
