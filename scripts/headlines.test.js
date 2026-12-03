import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parse, merge } from './headlines.js'

const item = (title, link, cat = 'Transactions', date = 'Wed, 02 Dec 2026 15:00:00 +0000') =>
  `<item><title>${title}</title><link>${link}</link><pubDate>${date}</pubDate><category><![CDATA[${cat}]]></category></item>`

test('keeps only lockout posts with safe links', () => {
  const xml = [
    item('Owners Implement Lockout &#8211; Day One', 'https://x.com/a'),
    item('Pirates Notes', 'https://x.com/b'),
    item('Pirates Notes', 'https://x.com/c', 'Collective Bargaining Agreement'),
    item('Lockout trick', 'javascript:alert(1)'),
    item('Lockout bad date', 'https://x.com/d', 'x', 'not a date'),
    item('Lockout too old', 'https://x.com/e', 'x', 'Tue, 12 Nov 2025 04:32:14 +0000'),
  ].join('')
  const got = parse(xml, 'S')
  assert.deepEqual(got.map((h) => h.url), ['https://x.com/a', 'https://x.com/c'])
  assert.equal(got[0].title, 'Owners Implement Lockout – Day One')
  assert.equal(got[0].when, '2026-12-02T15:00:00.000Z')
})

test('merge dedupes, sorts newest first, caps at 8', () => {
  const h = (url, when) => ({ url, when, title: url, source: 'S' })
  const old = Array.from({ length: 8 }, (_, i) => h(`u${i}`, `2026-11-0${i + 1}T00:00:00.000Z`))
  const got = merge(old, [h('u0', '2026-11-01T00:00:00.000Z'), h('new', '2026-12-01T00:00:00.000Z')])
  assert.equal(got.length, 8)
  assert.equal(got[0].url, 'new')
  assert.equal(new Set(got.map((x) => x.url)).size, 8)
})
