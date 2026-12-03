const fr = (navigator.language || '').toLowerCase().startsWith('fr')
const lang = fr ? 'fr' : 'en'
const L = (en, frText) => (fr ? frText : en)

const T = {
  today: L('Today', "Aujourd'hui"),
  day: L('Day', 'Jour'),
  week: L('Week', 'Semaine'),
  prev: L('Previous', 'Précédent'),
  next: L('Next', 'Suivant'),
  nextUp: L('Next', 'Prochaine'),
  ignore: L('Ignore', 'Ignorer'),
  ignoreAll: L('Ignore completely', 'Ignorer complètement'),
  ignoreHint: L('The reminder comes back when the meeting starts.', 'Le rappel revient au début de la réunion.'),
  ignoreAllHint: L('No more reminders for this meeting.', 'Plus aucun rappel pour cette réunion.'),
  noNext: L('No meeting with a video link in the next 7 days.', 'Aucune réunion avec un lien visio dans les 7 prochains jours.'),
  allAccounts: L('All accounts', 'Tous les comptes'),
  addAccount: L('+ Add an account…', '+ Ajouter un compte…'),
  join: L('Join', 'Rejoindre'),
  copy: L('Copy the link', 'Copier le lien'),
  copied: L('Copied', 'Copié'),
  openGoogle: L('Open in Google Calendar', 'Ouvrir dans Google Agenda'),
  close: L('Close', 'Fermer'),
  people: (n) => L(`${n} ${n > 1 ? 'people' : 'person'}`, `${n} personne${n > 1 ? 's' : ''}`),
  you: L('you', 'vous'),
  organizer: L('organizer', 'organisateur'),
  rs: { yes: L('Yes', 'Oui'), maybe: L('Maybe', 'Peut-être'), no: L('No', 'Non'), none: L('No answer', 'Sans réponse') },
  noTitle: L('(No title)', '(Sans titre)'),
  allDay: L('All day', 'Toute la journée'),
  inMin: (n) => L(`in ${n} min`, `dans ${n} min`),
  inHours: (h, m) => L(`in ${h} h ${m}`, `dans ${h} h ${m}`),
  left: (n) => L(`now · ${n} min left`, `en cours · encore ${n} min`),
  loading: L('Loading…', 'Chargement…'),
  setup: L('Set up Google Calendar', 'Configurer Google Agenda'),
  signIn: L('Sign in', 'Se connecter'),
  signInAgain: L('Sign in again', 'Se reconnecter'),
  settings: L('Settings', 'Réglages'),
  needsSignIn: (who) => L(`${who} is not signed in.`, `${who} n'est pas connecté.`),
  pending: (who) => L(`Waiting for the sign-in of ${who} in your browser…`, `En attente de la connexion de ${who} dans votre navigateur…`),
  revoked: (who) => L(`Google revoked the access to ${who}: sign in again.`, `Google a révoqué l'accès à ${who} : reconnectez-vous.`),
  failed: (who, e) => `${who}: ${e}`,
  calendars: L('Calendars', 'Agendas'),
  busy: L('Busy', 'Occupé'),
  noCalendars: L('The calendars you follow in Google Calendar show here.', 'Les agendas que vous suivez dans Google Agenda apparaissent ici.'),
  calendarOf: (n) => L(`${n}'s calendar`, `Agenda de ${n}`),
  remove: L('Remove', 'Retirer'),
  searchPerson: L('Add someone: name or email', "Ajouter quelqu'un : nom ou adresse"),
  noOne: L('No one in the directory. Type the full address and press Enter.', "Personne dans l'annuaire. Tapez l'adresse complète puis Entrée.")
}

const LOGO = '<svg viewBox="0 0 48 48"><rect x="13" y="13" width="22" height="22" fill="#fff"/><path fill="#1967d2" d="M4 13V8a4 4 0 0 1 4-4h5v9z"/><path fill="#4285f4" d="M13 4h22v9H13z"/><path fill="#fbbc04" d="M35 4h5a4 4 0 0 1 4 4v27h-9z"/><path fill="#ea4335" d="M35 44l9-9h-9z"/><path fill="#34a853" d="M13 35h22v9H13z"/><path fill="#188038" d="M4 35h9v9H8a4 4 0 0 1-4-4z"/><path fill="#4285f4" d="M4 13h9v22H4z"/><path fill="none" stroke="#4285f4" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M16.4 19.6Q17.4 18 19.8 18q3.2 0 3.2 3t-3.6 3q4 0 4 3.2t-3.6 3.3q-2.8 0-3.6-1.9M27 20.6l3-2.6v12.5"/></svg>'
const svg = (d, w = 1.5) => `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`
const IC = {
  cam: svg('<rect x="1.5" y="4" width="9" height="8" rx="1.5"/><path d="M10.5 7l4-2.2v6.4l-4-2.2"/>'),
  pin: svg('<path d="M8 14.5s4.5-4.3 4.5-8a4.5 4.5 0 0 0-9 0c0 3.7 4.5 8 4.5 8z"/><circle cx="8" cy="6.5" r="1.6"/>'),
  ext: svg('<path d="M9 2.5h4.5V7M13.5 2.5L7.5 8.5M12 9.5v3a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3"/>'),
  l: svg('<path d="M10 3L5 8l5 5"/>', 1.6),
  r: svg('<path d="M6 3l5 5-5 5"/>', 1.6),
  down: svg('<path d="M4 6l4 4 4-4"/>', 1.6),
  copy: svg('<rect x="5" y="5" width="8.5" height="8.5" rx="1.5"/><path d="M3 10.5V3.5A1 1 0 0 1 4 2.5h6.5"/>', 1.4),
  x: svg('<path d="M4 4l8 8M12 4l-8 8"/>', 1.6),
  back: svg('<path d="M10 3 5 8l5 5"/>')
}
const PALETTE = ['#F472B6', '#60A5FA', '#A3E635', '#FACC15', '#2DD4BF', '#A78BFA']
const MIN = 60000
const SOON = 5 * MIN
const PH = 40
const TOP = 10

const LINK = /https:\/\/[^\s<]+/g
const linked = (u) => `<a href="${u}" target="_blank">${u}</a>`
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const tint = (s) => PALETTE[[...String(s)].reduce((h, c) => h + c.charCodeAt(0), 0) % PALETTE.length]
const initials = (name) => (name || '?').replace(/[<>"]/g, '').split(/[\s.@_-]+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
const who = (p) => p.name || p.email
const av = (p) => { const c = tint(p.email); return `<span class="av" title="${esc(who(p))}" style="background:${c}26;color:${c}">${esc(initials(who(p)))}</span>` }
const title = (e) => e.title || (mine(e) ? T.noTitle : T.busy)
const mine = (e) => !e.calendar || e.calendar === 'primary'
const key = (e) => `${e.account}:${e.id}` + (mine(e) ? '' : `|${e.calendar}`)
const ck = (c) => `${c.account}|${c.id}`
const entries = () => [...S.cals, ...S.added.filter((a) => !S.cals.some((c) => ck(c) === ck(a)))].filter((c) => !S.acc || c.account === S.acc)
const calOf = (e) => entries().find((c) => c.account === e.account && c.id === e.calendar) || { id: e.calendar, name: e.calendar }
const color = (c) => c.color || tint(c.id)
const picked = () => [...S.on].map((k) => { const i = k.indexOf('|'); return { account: k.slice(0, i), id: k.slice(i + 1) } })

const hm = (ms) => new Date(ms).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const midnight = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x }
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
const monday = (d) => addDays(midnight(d), -((d.getDay() + 6) % 7))
const sameDay = (a, b) => dayKey(a) === dayKey(b)
const dur = (e) => { const m = Math.round((e.end - e.start) / MIN); return m >= 60 ? `${+(m / 60).toFixed(1)} h` : `${m} min` }

let seq = 0
const pending = new Map()
function ask(type, payload = {}) {
  const rid = ++seq
  squadron.send({ type, rid, ...payload })
  return new Promise((resolve, reject) => {
    pending.set(rid, { resolve, reject })
    setTimeout(() => { if (pending.delete(rid)) reject(new Error('Squadron did not answer.')) }, 170000)
  })
}

const S = { accounts: [], acc: '', mode: 'week', anchor: midnight(new Date()), events: [], errors: [], upcoming: [], loading: false, sel: null, accMenu: false, calMenu: false, sugg: [], suggIdx: 0, suggMsg: '', suggSignin: '', cals: [], added: [], on: new Set(), alert: null, ignMenu: false, focus: null, scroll: true, ready: false, loaded: '' }
const live = () => S.accounts.filter((a) => a.status === 'ok')

squadron.on((msg) => {
  if (msg.type === 'answer') {
    const p = pending.get(msg.rid)
    if (!p) return
    pending.delete(msg.rid)
    if (msg.error) p.reject(new Error(msg.error))
    else p.resolve(msg.data)
    return
  }
  if (msg.type === 'accounts') {
    const before = live().map((a) => a.id).join()
    S.accounts = msg.accounts
    if (G.start) runChecks()
    if (S.acc && !live().some((a) => a.id === S.acc)) S.acc = ''
    render()
    if (live().map((a) => a.id).join() !== before) { load(); loadCals() }
  }
  if (msg.type === 'upcoming') { S.upcoming = msg.events || []; S.alert = msg.alert || null; load(true) }
  if (msg.type === 'changed') load(true)
  if (msg.type === 'focus' && msg.event && msg.event.id) focusOn(msg.event)
})

function days() {
  if (S.mode === 'day') return [S.anchor]
  const m = monday(S.anchor)
  return [0, 1, 2, 3, 4].map((i) => addDays(m, i))
}

let searchTimer = 0
let searched = ''
function search(q) {
  clearTimeout(searchTimer)
  searched = q
  if (q.length < 2) { S.sugg = []; S.suggMsg = ''; S.suggSignin = ''; render(); return }
  searchTimer = setTimeout(() => ask('people', { query: q, account: S.acc }).then((d) => {
    if (searched !== q) return
    S.sugg = (d.people || []).filter((p) => !entries().some((c) => c.account === p.account && c.id === p.email))
    S.suggIdx = 0
    S.suggMsg = S.sugg.length ? '' : d.error || T.noOne
    S.suggSignin = d.signin || ''
    render()
  }).catch(() => {}), 250)
}

function addPerson(p) {
  const c = { account: p.account, id: p.email, name: p.name || p.email }
  if (!entries().some((x) => ck(x) === ck(c))) S.added = [...S.added, c]
  S.on.add(ck(c))
  S.sugg = []; S.suggMsg = ''; S.suggSignin = ''; searched = ''
  const input = document.querySelector('.addcal')
  if (input) input.value = ''
  load()
  setTimeout(() => document.querySelector('.addcal')?.focus())
}

function loadCals() {
  if (!live().length) return
  ask('calendars').then((d) => { S.cals = d.calendars || []; render() }).catch(() => {})
}

function load(quiet) {
  if (!live().length) { S.events = []; render(); return }
  const shown = days()
  const from = shown[0], to = addDays(shown[shown.length - 1], 1)
  const range = `${S.acc}|${dayKey(from)}|${dayKey(to)}|${[...S.on].sort()}`
  if (!quiet || range !== S.loaded) { S.loading = true; render() }
  ask('events', { account: S.acc, calendars: picked(), from: from.toISOString(), to: to.toISOString() })
    .then((d) => {
      if (`${S.acc}|${dayKey(days()[0])}|${dayKey(addDays(days()[days().length - 1], 1))}|${[...S.on].sort()}` !== range) return
      S.events = d.events || []
      S.errors = d.errors || []
      S.loaded = range
      if (S.focus) {
        const f = S.focus
        const hit = S.events.find((e) => mine(e) && e.account === f.account && e.id === f.id) || S.events.find((e) => mine(e) && e.id === f.id)
        if (hit) S.sel = key(hit)
        S.focus = null
        squadron.send({ type: 'focused' })
      }
    })
    .catch((e) => { S.errors = [{ account: '', error: e.message }] })
    .finally(() => { if (S.loaded === range || !quiet) S.loading = false; render() })
}

function focusOn(f) {
  S.focus = f
  if (S.acc && S.acc !== f.account) S.acc = ''
  if (f.start) S.anchor = midnight(new Date(f.start))
  S.scroll = true
  S.sel = null
  load()
}

const nowMs = () => Date.now()
const stateOf = (e, now) => e.allDay ? 'later' : e.end <= now ? 'past' : e.start <= now ? 'live' : e.start - now <= SOON ? 'soon' : 'later'
const hot = (e, now) => mine(e) && !!e.join && !e.allDay && e.end > now && e.start - now <= SOON
const isAlert = (e) => !!S.alert && e.account === S.alert.account && e.id === S.alert.id && e.start === S.alert.start
const shownAcc = (list) => (S.acc ? list.filter((e) => e.account === S.acc) : list)

function nextUp(now) {
  return shownAcc(S.upcoming).filter((e) => !e.allDay && e.join && e.end > now).sort((a, b) => a.start - b.start)[0]
}

function countdown(e, now) {
  const st = stateOf(e, now)
  if (st === 'live') return `<span class="cd live">${T.left(Math.max(1, Math.ceil((e.end - now) / MIN)))}</span>`
  if (st === 'past') return ''
  const d = new Date(e.start)
  if (!sameDay(d, new Date(now))) return `<span class="cd">${esc(d.toLocaleDateString(lang, { weekday: 'short' }))} ${hm(e.start)}</span>`
  const x = Math.ceil((e.start - now) / MIN)
  return `<span class="cd ${st === 'soon' ? 'soon' : ''}">${x < 60 ? T.inMin(x) : T.inHours(Math.floor(x / 60), String(x % 60).padStart(2, '0'))}</span>`
}

function avatars(e, n = 4) {
  const ps = e.people.filter((p) => !p.me)
  if (!ps.length) return ''
  return `<span class="avs">${ps.slice(0, n).map(av).join('')}${ps.length > n ? `<span class="more">+${ps.length - n}</span>` : ''}</span>`
}

const joinBtn = (e, now, sm) => e.join ? `<a class="join ${hot(e, now) ? 'hot' : ''} ${sm ? 'sm' : ''}" ${isAlert(e) ? 'data-alert' : ''} href="${esc(e.join)}" target="_blank" rel="noopener">${IC.cam}${T.join}</a>` : ''
const googleUrl = (e) => e.url ? `${e.url}${e.url.includes('?') ? '&' : '?'}authuser=${encodeURIComponent(e.email)}` : ''

const ignoreBtns = () => S.alert.phase !== 'soon' ? `<button class="flat sm" data-dismiss title="${T.ignoreAllHint}">${T.ignore}</button>`
  : `<span class="ign"><button class="flat sm" data-dismiss title="${T.ignoreHint}">${T.ignore}</button><button class="flat sm caret ${S.ignMenu ? 'on' : ''}" data-act="ignmenu" title="${T.ignoreAll}">${IC.down}</button>${S.ignMenu ? `<div class="menu"><div class="o" data-dismiss="all"><span class="nm">${T.ignoreAll}<small>${T.ignoreAllHint}</small></span></div></div>` : ''}</span>`

function stripView(now) {
  const e = S.upcoming.find(isAlert) || nextUp(now)
  if (!e) return `<div class="strip"><span class="dim">${T.noNext}</span></div>`
  return `<div class="strip ${hot(e, now) ? 'hot' : ''}"><span class="dim">${T.nextUp}</span><b data-focus="${esc(key(e))}" data-start="${e.start}">${esc(title(e))}</b><span class="mono dim">${hm(e.start)} – ${hm(e.end)}</span>${countdown(e, now)}${avatars(e)}<span class="grow"></span>${isAlert(e) ? ignoreBtns() : ''}${joinBtn(e, now, true)}</div>`
}

function dateLabel() {
  const shown = days()
  if (S.mode === 'day') {
    const s = S.anchor.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' })
    return s.charAt(0).toUpperCase() + s.slice(1)
  }
  return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' }).formatRange(shown[0], shown[shown.length - 1])
}

function barView() {
  const accounts = live()
  const cur = accounts.find((a) => a.id === S.acc)
  const label = cur ? cur.email : accounts.length === 1 ? accounts[0].email : T.allAccounts
  return `<div class="bar"><button class="sm" data-act="today">${T.today}</button><button class="flat sm" data-act="prev" title="${T.prev}">${IC.l}</button><button class="flat sm" data-act="next" title="${T.next}">${IC.r}</button>
    <span class="date">${esc(dateLabel())}</span><span class="grow"></span>
    <span class="seg"><button class="${S.mode === 'day' ? 'on' : ''}" data-mode="day">${T.day}</button><button class="${S.mode === 'week' ? 'on' : ''}" data-mode="week">${T.week}</button></span>
    <button class="sm" data-act="calmenu">${T.calendars}${S.on.size ? ` · ${S.on.size}` : ''}</button>
    <span class="acct" data-act="accmenu"><span>${esc(label)}</span>${IC.down}</span>
    ${S.accMenu ? `<div class="menu">${accounts.length > 1 ? `<div class="o ${S.acc ? '' : 'on'}" data-acc="">${T.allAccounts}</div>` : ''}${accounts.map((a) => `<div class="o ${S.acc === a.id || accounts.length === 1 ? 'on' : ''}" data-acc="${esc(a.id)}">${esc(a.email)}</div>`).join('')}<hr><div class="o" data-act="add">${T.addAccount}</div></div>` : ''}
    ${S.calMenu ? calMenu() : ''}
    ${S.loading ? '<div class="lbar"></div>' : ''}</div>`
}

function calMenu() {
  const list = entries()
  const rows = list.map((c) => `<div class="o" data-cal="${esc(ck(c))}"><span class="box ${S.on.has(ck(c)) ? 'on' : ''}">${S.on.has(ck(c)) ? CHECK : ''}</span><span class="dot" style="background:${esc(color(c))}"></span><span class="nm" title="${esc(c.id)}">${esc(c.name || c.id)}</span>${S.cals.some((x) => ck(x) === ck(c)) ? '' : `<button class="flat sm" data-unadd="${esc(ck(c))}" title="${T.remove}">${IC.x}</button>`}</div>`).join('')
  const sugg = S.sugg.map((p, i) => `<div class="o sg ${i === S.suggIdx ? 'act' : ''}" data-pick="${i}">${av(p)}<span class="nm">${esc(p.name || p.email)}<small>${esc(p.email)}</small></span></div>`).join('')
  const msg = S.suggMsg ? `<div class="hint">${esc(S.suggMsg).replace(LINK, linked)}${S.suggSignin ? ` <button class="sm" data-signin="${esc(S.suggSignin)}">${T.signInAgain}</button>` : ''}</div>` : ''
  return `<div class="menu cals">${rows || `<div class="hint">${T.noCalendars}</div>`}<hr><input class="addcal" placeholder="${esc(T.searchPerson)}" spellcheck="false" autocomplete="off">${sugg}${msg}</div>`
}

function lanes(list) {
  const out = []
  let group = [], end = 0
  const flush = () => {
    const cols = []
    for (const x of group) {
      let i = cols.findIndex((c) => c <= x.a)
      if (i < 0) { i = cols.length; cols.push(0) }
      cols[i] = x.b
      x.col = i
    }
    for (const x of group) x.cols = cols.length
    out.push(...group)
    group = []
  }
  for (const x of list) {
    if (group.length && x.a >= end) flush()
    group.push(x)
    end = Math.max(end, x.b)
  }
  if (group.length) flush()
  return out
}

const Y = (minutes) => TOP + minutes * PH / 60

function column(d, now) {
  const start = d.getTime(), stop = addDays(d, 1).getTime()
  const list = S.events
    .filter((e) => !e.allDay && e.start < stop && e.end > start)
    .map((e) => { const a = Math.max(e.start, start), b = Math.min(Math.max(e.end, e.start), stop); return { e, a, b: Math.max(b, a + 30 * MIN) } })
    .sort((x, y) => x.a - y.a || y.b - x.b)
  const blocks = lanes(list).map((x) => {
    const { e } = x
    const top = Y((x.a - start) / MIN)
    const h = Math.max((Math.min(Math.max(e.end, e.start), stop) - x.a) / MIN * PH / 60, 0)
    const w = 100 / x.cols
    const st = stateOf(e, now)
    const cls = ['ev', mine(e) ? '' : 'oc', st === 'past' ? 'past' : '', hot(e, now) ? 'hot' : '', e.response === 'maybe' || e.response === 'none' ? 'maybe' : '', S.sel === key(e) ? 'sel' : ''].join(' ')
    const short = h <= 30
    return `<div class="${cls}" data-ev="${esc(key(e))}" style="${mine(e) ? '' : `--c:${esc(color(calOf(e)))};`}top:${top + 1}px;height:${Math.max(h - 2, 20)}px;left:calc(${x.col * w}% + 4px);width:calc(${w}% - ${x.col === x.cols - 1 ? 10 : 6}px)" title="${esc(title(e))}">
      <div class="et">${esc(title(e))}${short ? ` <span class="em">${hm(e.start)}</span>` : ''}</div>${short ? '' : `<div class="em">${hm(e.start)} – ${hm(e.end)} ${e.join ? IC.cam : ''}</div>`}</div>`
  }).join('')
  const line = sameDay(d, new Date(now)) ? `<div class="now" style="top:${Y((now - start) / MIN) - 1}px"></div>` : ''
  return `<div>${blocks}${line}</div>`
}

function allDayRow(shown, grid) {
  const per = shown.map((d) => S.events.filter((e) => e.allDay && e.day <= dayKey(d) && dayKey(d) < (e.endDay || e.day)))
  if (!per.some((l) => l.length)) return ''
  return `<div class="alld" style="${grid}">${per.map((l) => `<div>${l.map((e) =>  `<span class="chip ${mine(e) ? '' : 'oc'} ${S.sel === key(e) ? 'sel' : ''}" data-ev="${esc(key(e))}" ${mine(e) ? '' : `style="--c:${esc(color(calOf(e)))}"`} title="${esc(title(e))}">${esc(title(e))}</span>`).join('')}</div>`).join('')}</div>`
}

function popView(now) {
  const e = S.events.find((x) => key(x) === S.sel)
  if (!e) return ''
  const d = new Date(e.allDay ? `${e.day}T00:00:00` : e.start)
  const date = d.toLocaleDateString(lang, { weekday: 'short', day: 'numeric', month: 'short' })
  const when = e.allDay ? `${date} · ${T.allDay}` : `${date} · ${hm(e.start)} – ${hm(e.end)} · ${dur(e)}`
  const shortLink = e.join.replace(/^https:\/\//, '')
  const people = [...e.people].sort((a, b) => (b.organizer - a.organizer) || (b.me - a.me))
  const loc = e.location && e.location !== e.join ? `<div class="row2">${IC.pin}<span class="loc" title="${esc(e.location)}">${esc(e.location)}</span></div>` : ''
  return `<div class="pop"><div class="ph"><h2>${esc(title(e))}<span class="tm">${esc(when)}</span></h2>
    ${e.url ? `<a class="flat" href="${esc(googleUrl(e))}" target="_blank" rel="noopener" title="${T.openGoogle}">${IC.ext}</a>` : ''}<button class="flat sm" data-close title="${T.close}">${IC.x}</button></div>
    ${mine(e) ? '' : `<div class="owner"><span class="dot" style="background:${esc(color(calOf(e)))}"></span>${esc(T.calendarOf(calOf(e).name || e.calendar))}</div>`}
    ${e.join ? `<div class="act">${joinBtn(e, now)}${countdown(e, now)}</div>` : ''}
    <div class="det">
      ${e.join ? `<div class="row2">${IC.cam}<span>${esc(e.provider)}</span><span class="lnk" title="${esc(e.join)}">${esc(shortLink)}</span><button class="flat sm" data-copy="${esc(e.join)}" title="${T.copy}">${IC.copy}</button></div>` : ''}
      ${loc}
      ${people.length ? `<h3>${T.people(people.length)}</h3><div class="ppl">${people.map((p) => `<div class="p">${av(p)}<span class="nm">${esc(who(p))}</span>${p.me && mine(e) ? `<small>· ${T.you}</small>` : ''}${p.organizer ? `<small>· ${T.organizer}</small>` : ''}<span class="rs ${p.response}">${T.rs[p.response] || ''}</span></div>`).join('')}</div>` : ''}
      ${e.description ? `<div class="desc">${esc(e.description)}</div>` : ''}
    </div></div>`
}

function calendarView() {
  const now = nowMs()
  const shown = days()
  const grid = `grid-template-columns:repeat(${shown.length},1fr)`
  const today = new Date(now)
  const hours = Array.from({ length: 25 }, (_, h) => `<div class="hr" style="top:${Y(h * 60)}px"></div>${h < 24 ? `<div class="hl" style="top:${Y(h * 60)}px">${String(h).padStart(2, '0')}:00</div>` : ''}`).join('')
  const errors = S.errors.map((e) => `<div class="err-row"><span class="grow">${esc(e.account ? T.failed(e.account, e.error) : e.error).replace(LINK, linked)}</span>${picked().some((c) => c.id === e.account) ? '' : `<button class="flat" data-gopen>${T.setup}</button>`}</div>`).join('')
  return `<div class="ext">${barView()}${stripView(now)}${errors}
    <div class="heads" style="${grid}">${shown.map((d) => `<div class="${sameDay(d, today) ? 'today' : ''}">${esc(d.toLocaleDateString(lang, { weekday: 'short' }))}<b>${d.getDate()}</b></div>`).join('')}</div>
    ${allDayRow(shown, grid)}
    <section class="grid">${hours}<div class="cols" style="${grid}">${shown.map((d) => column(d, now)).join('')}</div><div style="height:${Y(24 * 60) + 12}px"></div></section>
    ${popView(now)}</div>`
}

function banners() {
  return S.accounts.filter((a) => a.status !== 'ok').map((a) => {
    if (a.status === 'pending') return `<div class="banner"><span class="ring"></span><span class="grow">${T.pending(`<b>${esc(a.email)}</b>`)}</span><button data-signin="${esc(a.id)}">${T.signInAgain}</button></div>`
    if (a.status === 'revoked') return `<div class="banner err"><span class="grow">${T.revoked(`<b>${esc(a.email)}</b>`)}</span><button data-signin="${esc(a.id)}">${T.signInAgain}</button></div>`
    return `<div class="banner"><span class="grow">${T.needsSignIn(`<b>${esc(a.email)}</b>`)}</span><button class="primary" data-signin="${esc(a.id)}">${T.signIn}</button><button class="flat" data-settings="${esc(a.id)}">${T.settings}</button></div>`
  }).join('')
}

function scrollTarget() {
  const now = new Date()
  const shown = days()
  if (shown.some((d) => sameDay(d, now))) return Math.max(0, now.getHours() - 1)
  const first = S.events.filter((e) => !e.allDay).map((e) => new Date(e.start).getHours())
  return Math.min(8, ...first)
}

function placePop(app) {
  const pop = app.querySelector('.pop')
  const ev = app.querySelector('[data-ev].sel')
  const box = app.querySelector('.ext')
  if (!pop || !box) return
  if (!ev) { pop.style.left = '50%'; pop.style.top = '120px'; pop.style.transform = 'translateX(-50%)'; return }
  const r = ev.getBoundingClientRect(), b = box.getBoundingClientRect()
  const w = pop.offsetWidth, h = pop.offsetHeight
  let left = r.right - b.left + 8
  if (left + w > b.width - 8) left = r.left - b.left - w - 8
  if (left < 8) left = Math.max(8, b.width - w - 24)
  const top = Math.max(8, Math.min(r.top - b.top, b.height - h - 8))
  pop.style.left = `${left}px`
  pop.style.top = `${top}px`
}

function render() {
  const app = document.getElementById('app')
  if (!S.ready) { app.innerHTML = ''; return }
  if (!live().length || G.start || G.open) {
    app.innerHTML = `${G.start ? '' : banners()}<div class="guide">${guideView()}</div>`
    wire(app)
    wireGuide(app)
    return
  }
  const grid = app.querySelector('.grid')
  const top = grid ? grid.scrollTop : null
  const typed = app.querySelector('.addcal')
  const keep = typed && { v: typed.value, f: document.activeElement === typed }
  app.innerHTML = `${banners()}${calendarView()}`
  const input = keep && app.querySelector('.addcal')
  if (input) { input.value = keep.v; if (keep.f) input.focus() }
  const g = app.querySelector('.grid')
  if (S.scroll && !S.loading && S.loaded) { g.scrollTop = Math.max(0, Y(scrollTarget() * 60) - 6); S.scroll = false } else if (top != null) g.scrollTop = top
  wire(app)
  placePop(app)
}

function go(n) {
  S.anchor = addDays(S.anchor, S.mode === 'week' ? 7 * n : n)
  S.sel = null
  S.scroll = true
  load()
}

function keepView() {
  ask('view', { save: { mode: S.mode, acc: S.acc } }).catch(() => {})
}

function wire(app) {
  app.querySelectorAll('[data-gopen]').forEach((b) => b.onclick = () => { G.open = true; render() })
  app.querySelectorAll('[data-act]').forEach((b) => b.onclick = (e) => {
    e.stopPropagation()
    const act = b.dataset.act
    if (act === 'today') { S.anchor = midnight(new Date()); S.sel = null; S.scroll = true; load() }
    if (act === 'prev') go(-1)
    if (act === 'next') go(1)
    if (act === 'ignmenu') { S.ignMenu = !S.ignMenu; S.accMenu = false; S.calMenu = false; render() }
    if (act === 'accmenu') { S.accMenu = !S.accMenu; S.calMenu = false; render() }
    if (act === 'calmenu') { S.calMenu = !S.calMenu; S.accMenu = false; render(); if (S.calMenu) { loadCals(); app.querySelector('.addcal')?.focus() } }
    if (act === 'add') { S.accMenu = false; render(); ask('signin', { account: '' }).catch((err) => { G.err = err.message; render() }) }
  })
  app.querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => { if (S.mode === b.dataset.mode) return; S.mode = b.dataset.mode; S.sel = null; S.scroll = true; keepView(); load() })
  app.querySelectorAll('[data-acc]').forEach((o) => o.onclick = (e) => { e.stopPropagation(); S.accMenu = false; S.acc = live().length > 1 ? o.dataset.acc : ''; S.sel = null; keepView(); load() })
  app.querySelectorAll('[data-cal]').forEach((o) => o.onclick = (e) => {
    e.stopPropagation()
    const k = o.dataset.cal
    if (S.on.has(k)) S.on.delete(k); else S.on.add(k)
    load()
  })
  app.querySelectorAll('[data-unadd]').forEach((b) => b.onclick = (e) => {
    e.stopPropagation()
    const k = b.dataset.unadd
    S.added = S.added.filter((c) => ck(c) !== k); S.on.delete(k)
    load()
  })
  app.querySelectorAll('.addcal').forEach((input) => {
    input.oninput = () => search(input.value.trim())
    input.onkeydown = (e) => {
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && S.sugg.length) {
        e.preventDefault()
        S.suggIdx = (S.suggIdx + (e.key === 'ArrowDown' ? 1 : -1) + S.sugg.length) % S.sugg.length
        render()
        return
      }
      if (e.key !== 'Enter') return
      if (S.sugg.length) { addPerson(S.sugg[S.suggIdx]); return }
      const id = input.value.trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id)) { input.classList.add('bad'); return }
      const domain = id.split('@')[1]
      const accounts = live().filter((a) => !S.acc || a.id === S.acc)
      const a = accounts.find((x) => x.email.toLowerCase().endsWith(`@${domain}`)) || accounts[0]
      if (a) addPerson({ account: a.id, email: id, name: id })
    }
  })
  app.querySelectorAll('[data-pick]').forEach((o) => o.onclick = (e) => { e.stopPropagation(); addPerson(S.sugg[+o.dataset.pick]) })
  app.querySelectorAll('[data-ev]').forEach((el) => el.onclick = (e) => { e.stopPropagation(); S.sel = S.sel === el.dataset.ev ? null : el.dataset.ev; render() })
  app.querySelectorAll('[data-focus]').forEach((el) => el.onclick = (e) => {
    e.stopPropagation()
    const [account, ...id] = el.dataset.focus.split(':')
    focusOn({ account, id: id.join(':'), start: +el.dataset.start })
  })
  app.querySelectorAll('[data-dismiss]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); S.ignMenu = false; ask('dismiss', { all: b.dataset.dismiss === 'all' }) })
  app.querySelectorAll('a.join[data-alert]').forEach((a) => a.addEventListener('click', () => ask('dismiss', { all: true })))
  app.querySelectorAll('[data-close]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); S.sel = null; render() })
  app.querySelectorAll('[data-copy]').forEach((el) => el.onclick = (e) => {
    e.stopPropagation()
    copy(el.dataset.copy).then(() => { const before = el.innerHTML; el.textContent = T.copied; setTimeout(() => { el.innerHTML = before }, 1500) })
  })
  app.querySelectorAll('[data-signin]').forEach((b) => b.onclick = () => ask('signin', { account: b.dataset.signin }).catch(() => {}))
  app.querySelectorAll('[data-settings]').forEach((b) => b.onclick = () => ask('settings', { account: b.dataset.settings }).catch(() => {}))
}

document.addEventListener('click', (e) => {
  if (e.target.closest('a, .pop, .menu')) return
  if (S.accMenu || S.calMenu || S.ignMenu || S.sel) { S.accMenu = false; S.calMenu = false; S.ignMenu = false; S.sel = null; render() }
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && (S.sel || S.accMenu || S.calMenu || S.ignMenu)) { S.sel = null; S.accMenu = false; S.calMenu = false; S.ignMenu = false; render() }
})
window.addEventListener('resize', () => placePop(document.getElementById('app')))

function copy(text) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text))
  return Promise.resolve(fallbackCopy(text))
}

function fallbackCopy(text) {
  const area = document.createElement('textarea')
  area.value = text
  document.body.appendChild(area)
  area.select()
  const ok = document.execCommand('copy')
  area.remove()
  return ok
}

const SCOPES = ['https://www.googleapis.com/auth/calendar.readonly', 'https://www.googleapis.com/auth/directory.readonly']
const txt = (v) => (v && typeof v === 'object' ? v[lang] || v.en || '' : v || '')
const G = { open: false, start: null, kind: 'work', step: 0, done: new Set(), checks: null, checking: false }
const gval = (v) => `<span class="val">${esc(v)}<button class="cp" data-copy="${esc(v)}">${L('Copy', 'Copier')}</button></span>`
const b = (s) => `<b>${s}</b>`
const colon = fr ? ' : ' : ': '

function steps() {
  const work = G.kind === 'work'
  const api = { t: L('Turn on the Calendar and People APIs', 'Activer les API Calendar et People'), s: '30 s', why: L('Without it, Google answers “Google Calendar API has not been used in this project”.', 'Sans elle, Google répond « Google Calendar API has not been used in this project ».'),
    url: 'https://console.cloud.google.com/apis/library/calendar-json.googleapis.com',
    do: [L(`Check the project at the top left: the one that holds your client.`, `Vérifiez le projet en haut à gauche : celui qui contient votre client.`), L(`Click ${b('Enable')}. The page then shows ${b('API Enabled')}.`, `Cliquez ${b('Enable')}. La page affiche alors ${b('API Enabled')}.`),
      L(`Same for the <a href="https://console.cloud.google.com/apis/library/people.googleapis.com" target="_blank">People API</a>: it finds a colleague by name in ${b('Calendars')}.`, `Pareil pour l'<a href="https://console.cloud.google.com/apis/library/people.googleapis.com" target="_blank">API People</a> : elle trouve un collègue par son nom dans ${b('Agendas')}.`)] }
  const scope = { t: L('Allow read access to your calendar', "Autoriser la lecture de l'agenda"), s: '1 min', why: L('Two read-only permissions: your events, and your company directory to find a colleague. The extension never changes anything.', "Deux permissions en lecture seule : vos événements, et l'annuaire de l'entreprise pour trouver un collègue. L'extension ne modifie rien."),
    url: 'https://console.cloud.google.com/auth/scopes',
    do: [L(`Click ${b('Add or remove scopes')}.`, `Cliquez ${b('Add or remove scopes')}.`), L(`At the bottom, in ${b('Manually add scopes')}, paste ${gval(SCOPES.join(','))}`, `En bas, dans ${b('Manually add scopes')}, collez ${gval(SCOPES.join(','))}`),
      L(`Click ${b('Add to table')}, then ${b('Update')}.`, `Cliquez ${b('Add to table')}, puis ${b('Update')}.`), L(`Back on the page, click ${b('Save')}.`, `De retour sur la page, cliquez ${b('Save')}.`)] }
  const add = { t: L('Add your account', 'Ajouter votre compte'), s: '1 min', why: L('Squadron asks for the ID and the secret in its own form, and keeps the secret in the system keyring.', "Squadron demande l'ID et le secret dans son propre formulaire, et garde le secret dans le trousseau du système."), add: true }
  if (G.start === 'gmail') return [api, scope, { ...add, why: L('The same client ID and secret as in the Gmail extension. Squadron keeps the secret in the system keyring.', "Le même ID et le même secret que dans l'extension Gmail. Squadron garde le secret dans le trousseau du système.") }]
  return [
    { t: L('Create a Google Cloud project', 'Créer un projet Google Cloud'), s: '1 min', why: L('A project holds your client. Nothing to pay: the Calendar API is free.', "Un projet contient votre client. Rien à payer : l'API Calendar est gratuite."),
      url: 'https://console.cloud.google.com/projectcreate',
      do: [`${b('Project name')}${colon}${gval('Squadron')}`,
        work ? L(`${b('Organization')}: keep your company, not “No organization”: step 3 needs it.`, `${b('Organization')} : gardez votre entreprise, pas « No organization » : l'étape 3 en a besoin.`)
          : L(`${b('Location')}: leave ${b('No organization')}.`, `${b('Location')} : laissez ${b('No organization')}.`),
        L(`Click ${b('Create')}, then in the bell, ${b('Select project')}.`, `Cliquez ${b('Create')}, puis dans la cloche, ${b('Select project')}.`)],
      tip: L('Check the project name at the top left of Google Cloud before each step: Squadron.', 'Vérifiez le nom du projet en haut à gauche de Google Cloud avant chaque étape : Squadron.') },
    api,
    { t: L('Describe the app to Google', "Décrire l'app à Google"), s: '2 min', why: L('The screen Google shows when you sign in.', 'L’écran que Google montre à la connexion.'),
      url: 'https://console.cloud.google.com/auth/overview',
      do: [L(`Click ${b('Get started')}.`, `Cliquez ${b('Get started')}.`), `${b('App name')}${colon}${gval('Squadron')}`,
        L(`${b('User support email')}: your address, then ${b('Next')}.`, `${b('User support email')} : votre adresse, puis ${b('Next')}.`),
        L(`${b('Audience')}: ${b(work ? 'Internal' : 'External')}, then ${b('Next')}.`, `${b('Audience')} : ${b(work ? 'Internal' : 'External')}, puis ${b('Next')}.`),
        L(`${b('Contact information')}: your address, then ${b('Next')}.`, `${b('Contact information')} : votre adresse, puis ${b('Next')}.`),
        L(`Tick ${b('I agree…')}, then ${b('Continue')} and ${b('Create')}.`, `Cochez ${b('I agree…')}, puis ${b('Continue')} et ${b('Create')}.`)],
      tip: work ? L(`${b('Internal')} is greyed out? The project has no organization: redo step 1 with your company.`, `${b('Internal')} est grisé ? Le projet n'a pas d'organisation : refaites l'étape 1 avec votre entreprise.`) : null },
    ...(work ? [] : [{ t: L('Publish the app', "Publier l'app"), s: '30 s', why: L('In “Testing”, Google signs you out every 7 days.', 'En « Testing », Google vous déconnecte tous les 7 jours.'),
      url: 'https://console.cloud.google.com/auth/audience',
      do: [L(`Click ${b('Publish app')}, then ${b('Confirm')}.`, `Cliquez ${b('Publish app')}, puis ${b('Confirm')}.`), L(`The page shows ${b('In production')}: done.`, `La page affiche ${b('In production')} : c'est fait.`)] }]),
    scope,
    { t: L('Create the client', 'Créer le client'), s: '1 min', why: L('Its ID and secret are what you give Squadron, and your colleagues.', 'Son ID et son secret sont ce que vous donnez à Squadron, et à vos collègues.'),
      url: 'https://console.cloud.google.com/auth/clients/create',
      do: [L(`${b('Application type')}: ${b('Desktop app')}.`, `${b('Application type')} : ${b('Desktop app')}.`), `${b('Name')}${colon}${gval('Squadron')}`, L(`Click ${b('Create')}.`, `Cliquez ${b('Create')}.`),
        L(`A window shows the ${b('Client ID')} and the ${b('Client secret')}: click ${b('Download JSON')}, or copy both now.`, `Une fenêtre affiche le ${b('Client ID')} et le ${b('Client secret')} : cliquez ${b('Download JSON')}, ou copiez les deux maintenant.`)],
      tip: L(`${b('Google shows the secret only in this window.')} Lost it? Open the client and click Add secret.`, `${b('Google ne montre le secret que dans cette fenêtre.')} Perdu ? Ouvrez le client et cliquez Add secret.`), warn: true },
    add
  ]
}

const CHECK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="m3.5 8.3 3 3 6-6.3"/></svg>'

function current() {
  const order = { ok: 0, pending: 1, signin: 2, revoked: 3 }
  const a = [...S.accounts].sort((x, y) => (order[x.status] ?? 4) - (order[y.status] ?? 4))[0]
  const c = a && (G.checks || []).find((x) => x.id === a.id)
  return { a, c, r: c && c.result }
}

function winView() {
  const { a, c, r } = current()
  if (!a || a.status !== 'ok' || !c || !c.signed || !c.ok) return ''
  return `<div class="win">${CHECK}</div><h5>${L('Google Calendar is ready', 'Google Agenda est prêt')}</h5>
    <p class="why">${esc(txt(r.text))} · ${esc(txt(r.detail))}</p>
    <button class="primary" data-gdone>${L('Open my calendar', 'Ouvrir mon agenda')}</button>
    ${G.start === 'make' ? `<div class="tip">${L(`${b('Colleagues')}: give them the client ID and secret, through a password manager.`, `${b('Vos collègues')} : donnez-leur l'ID et le secret du client, par un gestionnaire de mots de passe.`)}</div>` : ''}`
}

function addView() {
  const { a, c, r } = current()
  const clientBad = a && c && !c.signed && !c.ok
  const isLive = a && a.status === 'ok'
  const apiOff = isLive && c && c.signed && !c.ok && /Calendar API/.test(txt(r.title))
  const btn = (cls, attr, label) => `<button class="${cls}" ${attr}>${label}</button>`
  const all = steps()
  const apiStep = all.findIndex((s) => s.url && s.url.includes('calendar-json'))
  const rows = [
    !a ? { st: 'now', t: L('Your address, client ID and secret', 'Votre adresse, ID et secret du client'),
      d: L(`Squadron's form asks for them: fill in, ${b('Test the connection')}, then ${b('Save')}.`, `Le formulaire de Squadron les demande : remplissez, ${b('Test the connection')}, puis ${b('Save')}.`),
      acts: btn('primary', 'data-act="add"', L('Add my account', 'Ajouter mon compte')) + (G.err ? `<span class="gerr">${esc(G.err)}</span>` : '') }
    : clientBad ? { st: 'bad', t: L('Your address, client ID and secret', 'Votre adresse, ID et secret du client'),
      d: esc([txt(r.title || r), txt(r.detail)].filter(Boolean).join(' · ')),
      acts: btn('primary', `data-settings="${esc(a.id)}"`, L('Fix the form', 'Corriger le formulaire')) }
    : { st: 'done', t: L('Your address, client ID and secret', 'Votre adresse, ID et secret du client'),
      d: esc(a.email) + (c && !isLive ? ` · ${L('Google knows this client', 'Google connaît ce client')}` : '') },
    !a || clientBad ? { st: '', t: L('Allow in your browser', 'Autoriser dans le navigateur'), d: L('Google opens after Save.', 'Google s’ouvre après Save.') }
    : isLive ? { st: 'done', t: L('Allow in your browser', 'Autoriser dans le navigateur'), d: L(`Connected as ${esc(a.email)}`, `Connecté en tant que ${esc(a.email)}`) }
    : a.status === 'pending' ? { st: 'now', t: L('Allow in your browser', 'Autoriser dans le navigateur'),
      d: L(`Google is open in your browser: pick your address, then ${b('Allow')}.`, `Google est ouvert dans votre navigateur : choisissez votre adresse, puis ${b('Allow')}.`)
        + (G.kind === 'work' ? '' : L(` Google warns that it has not verified the app: ${b('Advanced')} › ${b('Go to Squadron')}. It is yours.`, ` Google prévient que l'app n'est pas validée : ${b('Advanced')} › ${b('Go to Squadron')}. C'est la vôtre.`)),
      acts: btn('', `data-signin="${esc(a.id)}"`, L('Open Google again', 'Rouvrir Google')) }
    : { st: 'now', t: L('Allow in your browser', 'Autoriser dans le navigateur'), d: L('Sign in to give Squadron read access to this calendar.', 'Connectez-vous pour donner à Squadron la lecture de cet agenda.'),
      acts: btn('primary', `data-signin="${esc(a.id)}"`, T.signIn) },
    !isLive ? { st: '', t: L('Your calendar', 'Votre agenda'), d: L('Google Calendar is checked right after.', 'Google Agenda est vérifié juste après.') }
    : c && c.signed && !c.ok ? { st: 'bad', t: L('Your calendar', 'Votre agenda'), d: esc(txt(r.title || r)),
      acts: (apiOff && apiStep >= 0 ? btn('primary', `data-gstep="${apiStep}"`, L(`See step ${apiStep + 1}`, `Voir l'étape ${apiStep + 1}`)) : '') + btn('', 'data-gcheck', G.checking ? T.loading : L('Check again', 'Vérifier à nouveau')) }
    : { st: 'now', t: L('Your calendar', 'Votre agenda'), d: T.loading }
  ]
  return `<ol class="tl">${rows.map((x, i) => `<li class="${x.st}"><span class="dot">${x.st === 'done' ? CHECK : x.st === 'bad' ? '!' : i + 1}</span><div><span class="t">${x.t}</span><small>${x.d}</small>${x.acts ? `<div class="acts">${x.acts}</div>` : ''}</div></li>`).join('')}</ol>`
}

function guideView() {
  const all = steps()
  if (G.step >= all.length) G.step = all.length - 1
  const st = all[G.step]
  const win = G.start && winView()
  const railed = G.start === 'make' || G.start === 'gmail'
  const top = `<div class="gtop">${LOGO}<h4>${T.setup}</h4><small>${railed ? L(`Step ${G.step + 1} of ${all.length}`, `Étape ${G.step + 1} sur ${all.length}`) : G.start === 'have' ? L('With an existing client', 'Avec un client existant') : ''}</small><span class="grow"></span>
    ${G.start === 'make' ? `<div class="seg"><button class="${G.kind === 'work' ? 'on' : ''}" data-gkind="work">${L('Work address', 'Adresse pro')}</button><button class="${G.kind === 'perso' ? 'on' : ''}" data-gkind="perso">${L('Personal Gmail', 'Gmail perso')}</button></div>` : ''}
    ${(G.start || G.open) && !win ? `<button data-gback>${IC.back}${L('Back', 'Retour')}</button>` : ''}</div>`
  if (win) return `${top}<div class="gb"><div class="gmain center"><div class="gin">${win}</div></div></div>`
  if (!G.start) {
    return `${top}<div class="gb"><div class="gmain center"><div class="gin">${LOGO}<h5>${L('Your meetings next to your agents', 'Vos réunions à côté de vos agents')}</h5>
      <p class="why">${L('Google Calendar signs Squadron in with a Google client of your own, read only. Your events go from Google to this computer only.', "Google Agenda connecte Squadron avec un client Google à vous, en lecture seule. Vos événements vont de Google à cet ordinateur, et nulle part ailleurs.")}</p>
      <div class="pick"><div class="card" data-gstart="gmail"><h6>${L('I set up the Gmail extension', "J'ai configuré l'extension Gmail")}</h6><p>${L('Same client: turn on two APIs and add two scopes.', 'Même client : activez deux API et ajoutez deux permissions.')}</p><em>${L('About 3 minutes', 'Environ 3 minutes')}</em></div>
      <div class="card" data-gstart="have"><h6>${L('Someone gave me a client ID and secret', "On m'a donné un ID et un secret de client")}</h6><p>${L("A colleague already made your company's client.", 'Un collègue a déjà créé le client de votre entreprise.')}</p><em>${L('1 minute · one step', '1 minute · une étape')}</em></div>
      <div class="card" data-gstart="make"><h6>${L('Make the Google client', 'Créer le client Google')}</h6><p>${L('The first person of the company, or a personal Gmail.', "La première personne de l'entreprise, ou un Gmail perso.")}</p><em>${L('About 10 minutes', 'Environ 10 minutes')}</em></div></div></div></div></div>`
  }
  if (G.start === 'have') {
    return `${top}<div class="gb"><div class="gmain"><div class="gin"><div class="kick">${L('About 1 minute', 'Environ 1 minute')}</div><h5>${all[all.length - 1].t}</h5><p class="why">${L('Ask the colleague who made the client for its ID and secret, through your password manager rather than by mail. Its Google Cloud project needs the Calendar and People APIs turned on, and the calendar.readonly and directory.readonly scopes.', "Demandez l'ID et le secret au collègue qui a créé le client, par votre gestionnaire de mots de passe plutôt que par mail. Son projet Google Cloud doit avoir les API Calendar et People activées, et les permissions calendar.readonly et directory.readonly.")}</p>${addView()}</div></div></div>`
  }
  const rail = all.map((x, i) => `<div class="rs ${i === G.step ? 'on' : ''} ${G.done.has(x.t) ? 'done' : ''}" data-gstep="${i}"><span class="n">${G.done.has(x.t) ? '✓' : i + 1}</span><span>${esc(x.t)}<small>${x.s}</small></span></div>`).join('')
    + (G.start === 'make' ? `<div class="share">${L(`${b('Colleagues')} skip to the last step: give them the client ID and secret, through a password manager.`, `${b('Vos collègues')} passent directement à la dernière étape : donnez-leur l'ID et le secret du client, par un gestionnaire de mots de passe.`)}</div>` : '')
  const body = st.add ? addView() : `<a class="gopen" href="${esc(st.url)}" target="_blank">${IC.ext}${L('Open in Google Cloud', 'Ouvrir dans Google Cloud')}</a>
    <ol class="do">${st.do.map((d) => `<li>${d}</li>`).join('')}</ol>${st.tip ? `<div class="tip ${st.warn ? 'hot' : ''}">${st.tip}</div>` : ''}`
  const foot = st.add ? '' : `<div class="foot">${G.step ? `<button class="flat" data-gprev>${L('Previous', 'Précédent')}</button>` : ''}<span class="grow"></span><button class="primary" data-gnext>${L('Done, next step', 'Fait, étape suivante')}</button></div>`
  return `${top}<div class="gb"><div class="rail">${rail}</div><div class="gmain"><div class="gin"><div class="kick">${L('Step', 'Étape')} ${G.step + 1} · ${st.s}</div><h5>${esc(st.t)}</h5><p class="why">${st.why}</p>${body}${foot}</div></div></div>`
}

function runChecks() {
  G.checking = true
  ask('checks').then((d) => { G.checks = d.checks }).catch(() => {}).finally(() => { G.checking = false; render() })
}

function wireGuide(app) {
  app.querySelectorAll('[data-gstart]').forEach((el) => el.onclick = () => { G.start = el.dataset.gstart; G.step = 0; render(); if (G.start === 'have') runChecks() })
  app.querySelectorAll('[data-gkind]').forEach((el) => el.onclick = () => { G.kind = el.dataset.gkind; render() })
  app.querySelectorAll('[data-gstep]').forEach((el) => el.onclick = () => { if (G.start !== 'gmail') G.start = 'make'; G.step = +el.dataset.gstep; render(); if (steps()[G.step].add) runChecks() })
  app.querySelectorAll('[data-gback]').forEach((el) => el.onclick = () => { if (G.start) G.start = null; else G.open = false; render() })
  app.querySelectorAll('[data-gprev]').forEach((el) => el.onclick = () => { G.step--; render() })
  app.querySelectorAll('[data-gnext]').forEach((el) => el.onclick = () => { G.done.add(steps()[G.step].t); G.step++; render(); if (steps()[G.step].add) runChecks() })
  app.querySelectorAll('[data-gdone]').forEach((el) => el.onclick = () => { G.start = null; G.open = false; G.checks = null; S.scroll = true; render(); load() })
  app.querySelectorAll('[data-gcheck]').forEach((el) => el.onclick = () => runChecks())
  app.querySelectorAll('[data-gstart],[data-gkind],[data-gstep],[data-gback],[data-gprev],[data-gnext],[data-gdone]').forEach((el) => el.addEventListener('click', keepGuide))
}

function keepGuide() {
  ask('guide', { save: { start: G.start, kind: G.kind, step: G.step, done: [...G.done] } }).catch(() => {})
}

setInterval(() => { if (S.ready && live().length && !G.start && !document.hidden) render() }, 20000)

S.ready = true
render()
ask('view').then((v) => {
  if (v && v.mode) S.mode = v.mode === 'day' ? 'day' : 'week'
  if (v && v.acc) S.acc = v.acc
}).catch(() => {}).finally(() => squadron.send({ type: 'ready', lang }))
ask('guide').then((g) => {
  if (!g || !g.start) return
  Object.assign(G, { start: g.start, kind: g.kind || 'work', step: g.step || 0, done: new Set(g.done || []) })
  render()
  if (G.start === 'have' || steps()[G.step]?.add) runChecks()
}).catch(() => {})
