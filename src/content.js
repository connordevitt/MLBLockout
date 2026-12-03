// Everything the page says lives here. Update this file to update the site.
// `when`: 'YYYY-MM-DD' for a calendar date, or an ISO moment with offset for an exact time.

export const sources = {
  mlbtr: { name: 'MLB Trade Rumors: Major League Baseball implements lockout', url: 'https://www.mlbtraderumors.com/2026/12/major-league-baseball-to-implement-lockout-when-cba-expires.html' },
  ap: { name: 'AP via KIRO 7: MLB owners lock out players after CBA expires', url: 'https://www.kiro7.com/news/trending/mlb-owners-lock-out-players-after-cba-expires-2027-season-risk/LLKW6NRC75D3PPALX5KVRZSJOI/?outputType=amp' },
  br: { name: 'Bleacher Report: MLB lockout implemented after CBA expires', url: 'https://bleacherreport.com/articles/25529329-mlb-lockout-implemented-after-cba-expires-owners-eye-salary-cap-mlbpa-releases-statement' },
  yahoo: { name: "Yahoo Sports: MLB's lockout is underway with no end in sight", url: 'https://sports.yahoo.com/mlb/articles/mlb-lockout-underway-no-end-232406544.html' },
  faq: { name: 'MLB.com: FAQ on CBA negotiations between MLB and MLBPA', url: 'https://www.mlb.com/news/why-is-there-a-lockout-in-mlb-2026-27' },
  cap: { name: 'MLB.com: MLB increases cap and floor in latest proposal', url: 'https://www.mlb.com/news/mlb-increases-cap-and-floor-in-latest-proposal-sets-2028-target' },
  minimum: { name: "MLB.com: MLB's latest proposal includes minimum salary increase", url: 'https://www.mlb.com/news/mlb-cba-proposal-addresses-minimum-salary-free-agency' },
  cbs: { name: 'CBS Sports: MLB CBA negotiations timeline', url: 'https://cbssports.com/mlb/news/mlb-cba-negotiations-timeline-2026' },
}

export const lockout = {
  status: 'Locked out',
  start: '2026-12-02T00:01:00-05:00',
  updated: '2026-12-02',
  transactions: 'Frozen',
  openingDay: '2027-03-24',
}

// tag: 'disputed' | 'proposed' | 'agreed'. players: null when no public position was found.
export const issues = [
  {
    title: 'Salary cap and floor',
    owners: 'A $258.2 million cap and $180.2 million floor, starting in 2028',
    players: 'No cap of any kind',
    tag: 'disputed',
    body: "The owners want a hard cap: no club above it, every club at or above a floor. Their latest proposal sets a $258.2 million cap and a $180.2 million floor starting in 2028, keeping today's revenue sharing and luxury tax for 2027. The union says it won't accept any system that caps what players can earn.",
    source: 'cap',
  },
  {
    title: 'Revenue split and local TV',
    owners: 'Split revenue 50/50 and pool all local TV money',
    players: null,
    tag: 'disputed',
    body: "MLB proposes splitting baseball revenue 50/50 with players and pooling every team's local media money, shared equally across all 30 clubs. The league says that would also end local TV blackouts.",
    source: 'cap',
  },
  {
    title: 'Free agency',
    owners: 'Control players 30 and over for five years, not six. Drop the qualifying offer.',
    players: 'Proposed the five-year limit',
    tag: 'agreed',
    body: "MLB accepted the union's idea to cut the time a team controls players aged 30 and over from six years to five, and says it's willing to drop the qualifying offer.",
    source: 'minimum',
  },
  {
    title: 'Minimum salary',
    owners: 'Raise it to $1 million for players with two or more years of service',
    players: null,
    tag: 'proposed',
    body: 'MLB offered to raise the minimum from $780,000 to $1 million in 2027 for players with two or more years of service, and to grow the pre-arbitration bonus pool from $50 million to $65 million.',
    source: 'minimum',
  },
]

// actor: who acted ('owners' | 'players' | 'neutral'); sets the event's color on the page.
export const timeline = [
  { when: '2026-11-03', actor: 'owners', text: 'MLB proposes a $258.2 million cap and $180.2 million floor, phased in from 2028.', source: 'cap' },
  { when: '2026-12-01', actor: 'owners', text: 'Talks end without a deal about 8½ hours before the deadline. Commissioner Rob Manfred announces a lockout.', source: 'ap' },
  { when: '2026-12-01T23:59:00-05:00', actor: 'neutral', text: 'The 2022–26 collective bargaining agreement expires.', source: 'mlbtr' },
  { when: '2026-12-02T00:01:00-05:00', actor: 'owners', text: 'Owners lock out the players. Signings, trades and 40-man roster moves stop.', source: 'mlbtr' },
]
