import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { parseDocument, applyInput, createDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { createExtensions } from '@markflowjs/react/extensions'

const icon = { kind: 'icon', id: 'team:trophy', version: 1, source: 'Team', render: () => h('i', null, 'Cup') }
const card = {
  kind: 'component', id: 'team.leaderboard', version: 1, source: 'Team',
  parse: data => typeof data.name === 'string' ? { name: data.name } : null,
  render: data => h('strong', null, data.name),
}
const source = '~~~component\n{"component":"team.leaderboard","version":1,"props":{"name":"نور"}}\n~~~'
const sample = parseDocument(':icon[team:trophy, Winner]: :icon[cpu]:\n\n' + source)
const team = createExtensions().add(icon).add(card)
const html = (registry, document = sample) =>
  renderToStaticMarkup(h(Markflow, { document, ...registry.props }))

test('explicit replacements preserve the original parser, built-ins and other registries', () => {
  const other = team.replace({ ...icon, render: () => h('i', null, 'Medal') })
    .replace({ ...card, parse: () => null, render: data => h('b', null, data.name) })
  assert.match(html(other), /Medal.*<svg.*<b>نور<\/b>/)
  assert.match(html(team), /Cup.*<svg.*<strong>نور<\/strong>/)
  assert.match(html(createExtensions()), /<bdi>Winner<\/bdi>.*<svg.*data-language="component"/)
})

test('invalid definitions and collisions leave the installed pair untouched', () => {
  const original = html(team)
  for (const item of [icon, card]) {
    assert.throws(() => team.add({ ...item, source: 'Other' }), /Team and Other/)
    assert.throws(() => team.replace({ ...item, version: 2 }), /incompatible/)
    assert.throws(() => team.replace({ ...item, render: null }), /Invalid extension/)
  }
  assert.throws(() => createExtensions().add({ ...card, parse: undefined }), /Missing parser/)
  assert.equal(html(team), original)
})

test('unknown, malformed, open or mismatched requests cannot invoke a component', () => {
  let calls = 0
  const watched = team.replace({ ...card, render() { calls++; return h('div') } })
  for (const input of [source.replace(card.id, 'constructor'), source.replace(card.id, icon.id),
    source.replace('":1', '":2'), source.replace('"نور"', 'null'), source.replace('{"component"', '{"action":"run","component"'),
    source.replace('{"component"', '{"component'), source.replace('~~~component', '~~~component extra')]) {
    assert.match(html(watched, parseDocument(input)), /data-language="component"/)
  }
  const revision = { messageId: 'm', generation: 1 }
  const open = applyInput(createDocument(revision), { ...revision, seq: 1, kind: 'append', text: source })
  assert.match(html(watched, open), /data-language="component"/)
  assert.equal(calls, 0)
  html(watched, applyInput(open, { ...revision, seq: 2, kind: 'finish' }))
  assert.equal(calls, 1)
})

test('parser and factory failures keep the original content visible', () => {
  function fail() { throw new Error('unavailable') }
  const failed = team.replace({ ...icon, render: fail }).replace({ ...card, render: fail })
  assert.match(html(failed), /Winner.*<svg.*data-language="component".*نور/s)
  assert.match(html(createExtensions().add({ ...card, parse: fail })), /data-language="component"/)
})

test('registry identifiers and revisions are narrower than semantic names', () => {
  for (const id of ['team:card', 'Team.card', 'team.بطاقة', 'a.' + 'b'.repeat(63)]) {
    assert.throws(() => team.add({ ...card, id }), TypeError)
  }
  for (const version of [0, -1, 1.5, '1', Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => team.add({ ...icon, id: 'team:new', version }), TypeError)
  }
  assert.doesNotThrow(() => team.add({ ...card, id: 'a.' + 'b'.repeat(62) }))
})
