import { mount, flushSync } from 'svelte'
import Dom from './Dom.svelte'

export function attach(target) {
  const component = mount(Dom, { target })
  flushSync()
  return doc => component.draw(doc)
}
