// An application module, installed by the host. No registry mutation on import.
import { createElement as h } from 'react'

export function installGate(registry) {
  return registry.add({
    kind:'component', id:'airport.gate', source:'airport-demo', version:1,
    parse: props => Object.keys(props).length === 1 &&
      typeof props.gate === 'string' && /^[A-Z][0-9]{1,2}$/.test(props.gate)
        ? {gate:props.gate} : null,
    render: ({gate}) => h('bdi', {dir:'ltr'}, gate)
  })
}
