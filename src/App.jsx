import { lockout, issues, timeline, sources } from './content.js'
import { formatWhen, lockoutDay, localDay, daysBetween, readerTimeZone } from './time.js'
import headlines from './headlines.json'
import useNow from './useNow.js'

const MONTHS = [
  [2026, 11],
  [2027, 0],
  [2027, 1],
  [2027, 2],
]
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const SECTIONS = [
  ['calendar', 'Calendar'],
  ['started', 'What started it'],
  ['sides', 'Where each side stands'],
  ['timeline', 'Timeline'],
  ['headlines', 'Latest headlines'],
  ['sources', 'Sources'],
]
const startDay = lockout.start.slice(0, 10) // the lockout's calendar date in New York
const pad = (n) => String(n).padStart(2, '0')

const cellStyle = {
  before: 'text-dim/40',
  gone: 'gone bg-bone font-medium text-graphite',
  today: 'ring-2 ring-inset ring-bone font-semibold',
  future: 'bg-slot text-dim',
  opening: 'rounded-full ring-2 ring-inset ring-bone font-semibold',
}

function Month({ year, month, today }) {
  const first = new Date(Date.UTC(year, month, 1)).getUTCDay()
  const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const name = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(year, month, 1))
  return (
    <section aria-label={name}>
      <h3 className="mb-3 text-sm font-medium">{name}</h3>
      <div className="grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="pb-1 text-dim" aria-hidden="true">
            {d}
          </span>
        ))}
        {Array.from({ length: first }, (_, i) => (
          <span key={`pad${i}`} />
        ))}
        {Array.from({ length: count }, (_, i) => {
          const ymd = `${year}-${pad(month + 1)}-${pad(i + 1)}`
          const state =
            ymd === lockout.openingDay ? 'opening' : ymd < startDay ? 'before' : ymd < today ? 'gone' : ymd === today ? 'today' : 'future'
          return (
            <span
              key={ymd}
              className={`grid aspect-square place-items-center rounded-[3px] ${cellStyle[state]}`}
              style={state === 'gone' ? { animationDelay: `${Math.min(daysBetween(startDay, ymd) * 30, 1500)}ms` } : undefined}
              aria-label={state === 'opening' ? `${ymd}, Opening Day` : undefined}
            >
              {i + 1}
            </span>
          )
        })}
      </div>
    </section>
  )
}

const Section = ({ id, title, children }) => (
  <section id={id} className="scroll-mt-10 border-t border-line pt-12 pb-14">
    <h2 className="mb-6 text-xl font-semibold tracking-[-0.01em]">{title}</h2>
    {children}
  </section>
)

const SourceLink = ({ id }) => (
  <a href={sources[id].url} target="_blank" rel="noreferrer" className="link text-sm whitespace-nowrap">
    {sources[id].name.split(':')[0]}
  </a>
)

const Toc = () =>
  SECTIONS.map(([id, label]) => (
    <a key={id} href={`#${id}`} className="block rounded-md px-3 py-1.5 text-dim transition-colors hover:bg-slot hover:text-bone">
      {label}
    </a>
  ))

export default function App() {
  const now = useNow()
  const today = localDay(now)
  const day = lockoutDay(lockout.start, now)
  const untilOpening = daysBetween(today, lockout.openingDay)

  return (
    <div className="mx-auto flex max-w-7xl gap-14 px-5 py-12 sm:px-8 md:py-20">
      <nav aria-label="On this page" className="sticky top-12 hidden h-fit w-52 shrink-0 text-[15px] lg:block">
        <p className="mb-3 px-3 text-sm font-medium">On this page</p>
        <Toc />
      </nav>

      <div className="min-w-0 flex-1">
        <main className="text-[17px] leading-relaxed">
          <header className="pb-12">
            <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.05] font-semibold tracking-[-0.025em]">
              Day {day} of the MLB lockout.
              <span className="block text-dim">
                {untilOpening} {untilOpening === 1 ? 'day' : 'days'} until Opening Day.
              </span>
            </h1>
            <nav aria-label="On this page" className="mt-8 flex flex-wrap gap-1 text-[15px] lg:hidden">
              <Toc />
            </nav>
          </header>

          <Section id="calendar" title="Calendar">
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 xl:grid-cols-4 xl:gap-x-10">
              {MONTHS.map(([y, m]) => (
                <Month key={`${y}-${m}`} year={y} month={m} today={today} />
              ))}
            </div>
            <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-dim">
              <span className="flex items-center gap-2">
                <span className="size-3 rounded-[2px] bg-bone" /> Days the lockout has run
              </span>
              <span className="flex items-center gap-2">
                <span className="size-3 rounded-[2px] ring-2 ring-inset ring-bone" /> Today
              </span>
              <span className="flex items-center gap-2">
                <span className="size-3 rounded-full ring-2 ring-inset ring-bone" /> Opening Day, {formatWhen(lockout.openingDay)}
              </span>
            </p>
          </Section>

          <Section id="started" title="What started it">
            <p className="max-w-[64ch]">
              The owners locked the players out at {formatWhen(lockout.start)}, two minutes after the labor deal expired. Free agent signings, trades and 40-man roster moves are frozen until there's a new deal.{' '}
              <SourceLink id="mlbtr" />
            </p>
          </Section>

          <Section id="sides" title="Where each side stands">
            <dl className="max-w-[68ch] divide-y divide-line">
              {issues.map(({ title, owners, players, source }) => (
                <div key={title} className="py-5 first:pt-0">
                  <dt className="flex items-baseline justify-between gap-4 font-semibold">
                    {title}
                    <SourceLink id={source} />
                  </dt>
                  <dd className="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-[5.5rem_1fr]">
                    <span className="text-dim">Owners</span>
                    <span>{owners}</span>
                    <span className="text-dim">Players</span>
                    <span className={players ? '' : 'text-dim'}>{players ?? 'No public position reported'}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section id="timeline" title="Timeline">
            <ol className="ml-1 max-w-[68ch] border-l border-dim/50">
              {timeline.map(({ when, text, source }) => (
                <li key={when} className="relative pb-8 pl-7 last:pb-0">
                  <span className="absolute top-[0.45rem] -left-[5px] size-[9px] rounded-full bg-bone" aria-hidden="true" />
                  <time dateTime={when} className="block text-[15px] text-dim">
                    {formatWhen(when)}
                  </time>
                  <span>
                    {text} <SourceLink id={source} />
                  </span>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="headlines" title="Latest headlines">
            <p className="mb-6 max-w-[64ch] text-sm text-dim">
              Collected automatically from MLB Trade Rumors every six hours, without review. Last checked {formatWhen(headlines.checked)}.
            </p>
            {headlines.items.length ? (
              <ul className="max-w-[68ch] divide-y divide-line">
                {headlines.items.map(({ title, url, source, when }) => (
                  <li key={url} className="py-4 first:pt-0">
                    <a href={url} target="_blank" rel="noreferrer" className="link font-medium">
                      {title}
                    </a>
                    <span className="mt-1 block text-sm text-dim">
                      {source}, <time dateTime={when}>{formatWhen(when)}</time>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-dim">No lockout headlines yet. The next check runs within six hours.</p>
            )}
          </Section>

          <Section id="sources" title="Sources">
            <ul className="max-w-[68ch] space-y-2.5">
              {Object.entries(sources).map(([id, { name, url }]) => (
                <li key={id}>
                  <a href={url} target="_blank" rel="noreferrer" className="link">
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        </main>

        <footer className="border-t border-line pt-6 text-sm text-dim">
          Times are in your timezone, {readerTimeZone()}. Last updated {formatWhen(lockout.updated)}.
        </footer>
      </div>
    </div>
  )
}
