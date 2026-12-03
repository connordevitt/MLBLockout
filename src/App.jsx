import { useEffect, useRef, useState } from 'react'
import { lockout, issues, timeline, sources } from './content.js'
import { formatWhen, lockoutDay, localDay, daysBetween, readerTimeZone, timeAgo, dayOf, formatTime } from './time.js'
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
const CALENDAR_START = '2026-12-01'
const startDay = lockout.start.slice(0, 10) // the lockout's calendar date in New York
const pad = (n) => String(n).padStart(2, '0')

const ACTORS = {
  owners: { name: 'Owners', dot: 'bg-owners', text: 'text-owners' },
  players: { name: 'Players', dot: 'bg-players', text: 'text-players' },
  neutral: { name: 'Neither side', dot: 'bg-bone', text: 'text-bone' },
}

const cellStyle = {
  before: 'text-dim/40',
  gone: 'gone bg-bone font-medium text-graphite',
  today: 'ring-2 ring-inset ring-bone font-semibold',
  future: 'bg-slot text-dim',
  opening: 'rounded-full ring-2 ring-inset ring-bone font-semibold',
}

// Timeline events grouped by the calendar day they land on for this reader.
const eventsByDay = timeline.reduce((acc, ev, i) => {
  ;(acc[dayOf(ev.when)] ??= []).push({ ...ev, i })
  return acc
}, {})

const Dot = ({ actor, className = '' }) => <span className={`inline-block size-2 shrink-0 rounded-full ${ACTORS[actor].dot} ${className}`} aria-hidden="true" />

// Clicking a timeline date opens the same card on the calendar.
function openDay(ymd) {
  const btn = document.querySelector(`[popovertarget="pop-${ymd}"]`)
  if (!btn) return
  btn.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  btn.focus({ preventScroll: true })
  btn.click()
}

function DayCard({ ymd, events }) {
  return (
    <div id={`pop-${ymd}`} popover="auto" className="day-pop w-76 max-w-[calc(100vw-1.5rem)] normal-nums rounded-lg border border-slot bg-[#1b1e23] p-4 text-left text-sm leading-normal text-bone shadow-2xl shadow-black/50">
      <p className="mb-3 font-semibold">{formatWhen(ymd)}</p>
      <ul className="space-y-3">
        {events.map(({ i, when, actor, text, source }) => (
          <li key={i}>
            <span className={`flex items-center gap-2 text-xs font-medium ${ACTORS[actor].text}`}>
              <Dot actor={actor} />
              {ACTORS[actor].name}
              {when.length > 10 && <span className="font-normal text-dim">{formatTime(when)}</span>}
            </span>
            <p className="mt-1">{text}</p>
            <p className="mt-1.5 flex gap-4">
              <SourceLink id={source} />
              <a href={`#tl-${i}`} className="link text-sm" onClick={(e) => e.currentTarget.closest('[popover]').hidePopover()}>
                See in timeline
              </a>
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Month({ year, month, today }) {
  const first = new Date(Date.UTC(year, month, 1)).getUTCDay()
  const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const name = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(year, month, 1))
  return (
    <section aria-label={name} className="w-[85%] shrink-0 snap-start sm:w-auto">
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
          const cls = `relative grid aspect-square place-items-center rounded-[3px] ${cellStyle[state]}`
          const style = state === 'gone' ? { animationDelay: `${Math.min(daysBetween(startDay, ymd) * 30, 1500)}ms` } : undefined
          const events = eventsByDay[ymd]
          if (!events)
            return (
              <span key={ymd} className={cls} style={style} aria-label={state === 'opening' ? `${formatWhen(ymd)}, Opening Day` : undefined}>
                {i + 1}
              </span>
            )
          const actors = [...new Set(events.map((e) => e.actor))]
          return (
            <span key={ymd} className="contents">
              <button
                popoverTarget={`pop-${ymd}`}
                className={`${state === 'before' ? cls.replace('text-dim/40', 'text-dim') : cls} cursor-pointer transition-shadow hover:ring-2 hover:ring-link`}
                style={style}
                aria-label={`${formatWhen(ymd)}: ${events.length === 1 ? '1 event' : `${events.length} events`}`}
              >
                {i + 1}
                <span className="absolute top-[3px] right-[3px] flex gap-px">
                  {actors.map((a) => (
                    <Dot key={a} actor={a} className="size-[5px] ring-1 ring-graphite/70" />
                  ))}
                </span>
              </button>
              <DayCard ymd={ymd} events={events} />
            </span>
          )
        })}
      </div>
    </section>
  )
}

const Section = ({ id, title, children }) => (
  <section id={id} className="scroll-mt-20 border-t border-line pt-12 pb-14 lg:scroll-mt-10">
    <h2 className="mb-6 text-xl font-semibold tracking-[-0.01em]">{title}</h2>
    {children}
  </section>
)

const SourceLink = ({ id }) => (
  <a href={sources[id].url} target="_blank" rel="noreferrer" className="link text-sm whitespace-nowrap">
    {sources[id].name.split(':')[0]}
  </a>
)

const Toc = ({ active, anchor }) =>
  SECTIONS.map(([id, label]) => (
    <a
      key={id}
      href={`#${id}`}
      aria-current={id === active ? 'location' : undefined}
      style={anchor && id === active ? { anchorName: '--toc-active' } : undefined}
      className="block rounded-md px-3 py-1.5 text-dim transition-colors hover:bg-slot hover:text-bone aria-[current]:text-bone"
    >
      {label}
    </a>
  ))

// Which section is in the reading band near the top of the screen.
function useActiveSection() {
  const [active, setActive] = useState(SECTIONS[0][0])
  useEffect(() => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)), {
      rootMargin: '-25% 0px -65% 0px',
    })
    SECTIONS.forEach(([id]) => io.observe(document.getElementById(id)))
    return () => io.disconnect()
  }, [])
  return active
}

const Legend = ({ items }) => (
  <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-dim">
    {items.map(([swatch, label]) => (
      <span key={label} className="flex items-center gap-2">
        {swatch} {label}
      </span>
    ))}
  </p>
)

export default function App() {
  const now = useNow()
  const active = useActiveSection()
  const monthsRow = useRef(null)
  // Phones open the calendar on the current month (no effect where the full grid shows).
  useEffect(() => {
    const row = monthsRow.current
    const ym = localDay().slice(0, 7)
    const i = Math.max(0, MONTHS.findLastIndex(([y, m]) => `${y}-${pad(m + 1)}` <= ym))
    row.scrollLeft = row.children[i].offsetLeft - row.offsetLeft - 20
  }, [])
  // Keep the current section's link in view in the phone/tablet row.
  useEffect(() => {
    const row = document.getElementById('mobile-toc')
    const link = row?.querySelector('[aria-current]')
    if (link) row.scrollTo({ left: link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2, behavior: 'smooth' })
  }, [active])
  const today = localDay(now)
  const day = lockoutDay(lockout.start, now)
  const untilOpening = daysBetween(today, lockout.openingDay)

  return (
    <div className="mx-auto flex max-w-7xl gap-14 px-5 py-12 sm:px-8 md:py-20">
      <nav aria-label="On this page" className="sticky top-12 hidden h-fit w-52 shrink-0 text-[15px] lg:block">
        <p className="mb-3 px-3 text-sm font-medium">On this page</p>
        <div className="relative">
          <span className="toc-marker w-0.5 rounded-full bg-bone" aria-hidden="true" />
          <Toc active={active} anchor />
        </div>
      </nav>

      <div className="min-w-0 flex-1">
        <main className="text-[17px] leading-relaxed">
          <header className="pb-8 lg:pb-12">
            <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.05] font-semibold tracking-[-0.025em]">
              Day {day} of the MLB lockout.
              <span className="block text-dim">
                {untilOpening} {untilOpening === 1 ? 'day' : 'days'} until Opening Day.
              </span>
            </h1>
            <p className="mt-5 text-dim">
              Started {formatWhen(lockout.start)}, {timeAgo(lockout.start, now)}.
            </p>
          </header>
          {/* Phones and tablets: the sidebar becomes a pinned row that scrolls sideways. */}
          <nav
            id="mobile-toc"
            aria-label="On this page"
            className="sticky top-0 z-10 -mx-5 mb-10 flex gap-1 overflow-x-auto bg-graphite/85 px-3 py-2 text-[15px] shadow-[0_10px_16px_-10px_rgb(0_0_0/0.7)] backdrop-blur-md [scrollbar-width:none] sm:-mx-8 sm:px-6 lg:hidden [&>a]:whitespace-nowrap"
          >
            <Toc active={active} />
          </nav>

          <Section id="calendar" title="Calendar">
            <p className="-mt-3 mb-8 text-[15px] text-dim">Days with a dot had news. Select one to see what happened.</p>
            {/* Phones: swipe between months. Tablet and up: the full grid. */}
            <div
              ref={monthsRow}
              className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-6 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 sm:overflow-visible sm:px-0 xl:grid-cols-4 xl:gap-x-10"
            >
              {MONTHS.map(([y, m]) => (
                <Month key={`${y}-${m}`} year={y} month={m} today={today} />
              ))}
            </div>
            <Legend
              items={[
                [<span className="size-3 rounded-[2px] bg-bone" />, 'Days the lockout has run'],
                [<span className="size-3 rounded-[2px] ring-2 ring-inset ring-bone" />, 'Today'],
                [<span className="size-3 rounded-full ring-2 ring-inset ring-bone" />, `Opening Day, ${formatWhen(lockout.openingDay)}`],
                [<Dot actor="owners" />, 'Owners acted'],
                [<Dot actor="players" />, 'Players acted'],
              ]}
            />
          </Section>

          <Section id="started" title="What started it">
            <p className="max-w-[64ch]">
              The owners locked the players out at {formatWhen(lockout.start)}, two minutes after the labor deal expired. Free agent signings, trades and 40-man roster moves are frozen until there's a new deal.{' '}
              <SourceLink id="mlbtr" />
            </p>
          </Section>

          <Section id="sides" title="Where each side stands">
            <dl className="max-w-[68ch] divide-y divide-line">
              {issues.map(({ title, owners, players, tag, source }) => (
                <div key={title} className="py-5 first:pt-0">
                  <dt className="flex items-baseline justify-between gap-4 font-semibold">
                    <span className="flex items-center gap-3">
                      {title}
                      {tag === 'agreed' && (
                        <span className="flex items-center gap-1.5 text-sm font-normal text-dim">
                          <span className="flex">
                            <Dot actor="owners" />
                            <Dot actor="players" className="-ml-0.5" />
                          </span>
                          Agreed
                        </span>
                      )}
                    </span>
                    <SourceLink id={source} />
                  </dt>
                  <dd className="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-[5.5rem_1fr]">
                    <span className="flex items-center gap-2 text-owners">
                      <Dot actor="owners" /> Owners
                    </span>
                    <span>{owners}</span>
                    <span className="flex items-center gap-2 text-players">
                      <Dot actor="players" /> Players
                    </span>
                    <span className={players ? '' : 'text-dim'}>{players ?? 'No public position reported'}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section id="timeline" title="Timeline">
            <ol className="ml-1 max-w-[68ch] border-l border-dim/50">
              {timeline.map(({ when, actor, text, source }, i) => {
                const onCalendar = dayOf(when) >= CALENDAR_START
                return (
                  <li key={when} id={`tl-${i}`} className="tl-item relative -ml-px scroll-mt-24 rounded-r-md pb-8 pl-7 last:pb-0">
                    <span className={`absolute top-[0.45rem] -left-[5px] size-[9px] rounded-full ${ACTORS[actor].dot}`} aria-hidden="true" />
                    <span className="flex items-center gap-3 text-[15px]">
                      {onCalendar ? (
                        <button onClick={() => openDay(dayOf(when))} className="link cursor-pointer text-[15px]" title="Show on the calendar">
                          <time dateTime={when}>{formatWhen(when)}</time>
                        </button>
                      ) : (
                        <time dateTime={when} className="text-dim">
                          {formatWhen(when)}
                        </time>
                      )}
                      <span className={`text-sm ${ACTORS[actor].text}`}>{ACTORS[actor].name}</span>
                    </span>
                    <span>
                      {text} <SourceLink id={source} />
                    </span>
                  </li>
                )
              })}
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
