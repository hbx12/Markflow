import { mount } from 'svelte'
import { writable } from 'svelte/store'
import Reply from './Reply.svelte'

export function attach(target) {
  const blocks = writable([])
  mount(Reply, { target, props: { blocks } })
  return doc => blocks.set(doc.blocks)
}
