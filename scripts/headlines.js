// Pulls lockout headlines from publisher RSS feeds into src/headlines.json.
// Runs before every build (npm prebuild); the deploy workflow also runs it on a schedule.
// No AI: it keeps posts whose title or category matches MATCH, nothing more.
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const FEEDS = ['https://www.mlbtraderumors.com/feed']
const MATCH = /lockout|collective bargaining|\bCBA\b|labor|salary cap|MLBPA/i
const SINCE = new Date('2026-11-01T00:00:00Z') // older posts predate the lockout fight
const KEEP = 8
const OUT = fileURLToPath(new URL('../src/headlines.json', import.meta.url))

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const decode = (s) =>
  s
    .replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&(\w+);/g, (m, n) => entities[n] ?? m)
    .trim()

const field = (xml, tag) => [...xml.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => decode(m[1]))

// ponytail: regex RSS parsing, fine for well-formed WordPress feeds; swap in an XML parser if a feed breaks it.
export function parse(xml, source) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap(([, item]) => {
    const [title] = field(item, 'title')
    const [link] = field(item, 'link')
    const [pubDate] = field(item, 'pubDate')
    const when = new Date(pubDate)
    const relevant = [title, ...field(item, 'category')].some((t) => MATCH.test(t ?? ''))
    // Feed data is untrusted: only https links and real dates get through.
    if (!relevant || !title || !/^https:\/\//.test(link ?? '') || !(when >= SINCE)) return []
    return [{ title, url: link, source, when: when.toISOString() }]
  })
}

// New items win over old ones with the same link; newest first.
export const merge = (old, fresh) =>
  [...new Map([...old, ...fresh].map((h) => [h.url, h])).values()].sort((a, b) => b.when.localeCompare(a.when)).slice(0, KEEP)

async function main() {
  const old = JSON.parse(await readFile(OUT, 'utf8').catch(() => '{"items":[]}')).items
  const fresh = []
  for (const url of FEEDS) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      fresh.push(...parse(await res.text(), 'MLB Trade Rumors'))
    } catch (e) {
      console.warn(`headlines: skipped ${url} (${e.message}), keeping saved headlines`)
    }
  }
  await writeFile(OUT, JSON.stringify({ checked: new Date().toISOString(), items: merge(old, fresh) }, null, 2) + '\n')
  console.log(`headlines: ${fresh.length} matching from feeds, ${merge(old, fresh).length} saved`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
