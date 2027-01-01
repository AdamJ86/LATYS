/**
 * Does the site ask for a file that isn't there?   node tools/files-there.mjs [folder of the site]
 *
 * Every page, style sheet and script is read. Plain addresses are looked up as they stand, to the letter (GitHub tells
 * upper from lower case, Windows does not); links to a place within a page need that place. Where a script puts a name
 * together, every name it can come to is tried: all places, all sizes, all of Vicky's films in both sizes, all films of the
 * guide. A script line that makes an address in a way this list does not know is an error too: add it to BUILT.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, posix, resolve } from 'node:path'
import vm from 'node:vm'
const ROOT = resolve(process.argv[2] ?? join(import.meta.dirname, '..')), text = (f) => readFileSync(join(ROOT, f), 'utf8')
const files = new Set(), walk = (d) => { for (const e of readdirSync(join(ROOT, d), { withFileTypes: true })) if (!e.name.startsWith('.')) e.isDirectory() ? walk(d + e.name + '/') : files.add(d + e.name) }; walk('')
const js = [...files].filter((f) => f.endsWith('.js')), css = [...files].filter((f) => f.endsWith('.css')), pages = [...files].filter((f) => f.endsWith('.html'))
const EXT = 'webp|jpe?g|png|svg|ico|gif|mp4|webm|mp3|wav|vtt|json|js|css|woff2?|html|xml|txt'
const asked = new Map(), wrong = [], ask = (f, by) => asked.set(f, [...(asked.get(f) ?? []), by])
const all = (...lists) => lists.reduce((a, l) => a.flatMap((x) => l.map((y) => x + y)), [''])

// what the scripts themselves know
const { PLACE, PHONE, KIND, FINE } = vm.runInNewContext(text('house/place.js') + '\n' + text('house/made.js') + '\n;({ PLACE, PHONE, KIND, FINE })', { navigator: {}, document: { getElementById: () => null, querySelector: () => null }, matchMedia: () => ({}) })
const places = Object.keys(PLACE), wide = ['', '-s', '-l', '-xl'], every = [...wide, ...Object.keys(PHONE)], words = (s) => [...s.matchAll(/'(\w+)'/g)].map((m) => m[1])
const HER = (() => {
  const t = ['her', 'room', 'try', 'home'].map((f) => text(`house/${f}.js`)).join('\n'), lists = [...t.matchAll(/(?:\b(?:QUIET|TALK) = |\bt = this\.talking \? |(?<=\]) : )\[((?:'\w+'(?:, )?)+)\]/g)]
  if (lists.length !== 2) wrong.push('her.js: QUIET and TALK not found')
  for (const m of t.matchAll(/her\.play\(([^'][^,)]*)/g)) if (m[1] !== 'TALK[this.turn++ % TALK.length]') wrong.push(`her.play(${m[1]}): which film?`)
  return [...new Set([...lists.flatMap((m) => words(m[1])), ...[...t.matchAll(/(?:her|this)\.play\('(\w+)'|\bname: '(\w+)'/g)].map((m) => m[1] ?? m[2])])]
})()
const NEW = /FILMS = 'house\/her\/'/.test(text('house/her.js')) // (her earlier films: one size, in vicky/)
const guide = () => [...text('house/guide.js').matchAll(/^\s+\['(\w+)', /gm)].map((m) => m[1])

const finer = (kind) => all([`house/rooms/${kind}-`], FINE[kind], Object.keys(PHONE), ['3.webp']) // (for phones of three times the density)

// [what stands in the script, every file it can come to]
const BUILT = [
  ['v.src = `${FILMS}${job.name}${this.size()}.mp4${SET}`', () => all(['house/her/'], HER, ['', '-l'], ['.mp4'])],
  ['one.src = `${FILMS}first${(this.worn = size)}.webp${SET}`', () => ['house/her/first.webp', 'house/her/first-l.webp']],
  ["i.src = FILMS + 'still.webp' + SET", () => ['house/her/still.webp']],
  ['`house/rooms/${kind}-${place}${fine(kind, place, size)}.webp${FRESH[place] ? \'?v=\' + FRESH[place] : \'\'}`', () => [...all(['house/rooms/view-'], places, every, ['.webp']), ...finer('view'), ...all(['house/rooms/water-'], places, ['.webp'])]],
  ['fetch(src)', () => []], // (lake.js: what `picture` made)
  ["pic.src = pic.dataset.src.replace('.webp', fine('house', pic.dataset.place, size) + '.webp')", () => [...finer('house'), ...text('index.html').matchAll(/data-src="([^"?]+)\.webp/g)].flatMap((m) => every.map((s) => `${m[1]}${s}.webp`))],
  ['p.out.src = `house/rooms/view-${p.place}${this.size()}.webp`', () => all(['house/rooms/view-'], [...new Set([...text('house/can.js').matchAll(/\bplace: '(\w+)'/g)].map((m) => m[1]))], wide, ['.webp'])],
  ['this.pic.src = `house/rooms/view-night${idea.size(this.wide, 1600)}.webp`', () => all(['house/rooms/view-night'], wide, ['.webp'])],
  ['src="house/rooms/pane-${k}.webp?v=4"', () => all(['house/rooms/pane-'], places, ['.webp'])],
  ["url(house/photos/photo-${KIND[m.kind].pic ?? m.kind}${b ? 2 : ''}.webp)", () => all(['house/photos/photo-'], Object.entries(KIND).map(([k, v]) => v.pic ?? k), ['', '2'], ['.webp'])],
  ["fetch('./latys-latest.json', { cache: 'no-store' })", () => ['latys-latest.json']],
  ['fetch(SEATS_ENDPOINT, { cache: \'no-store\' })', () => []], // (another host)
  ["fetch('./latys2-latest.json', { cache: 'no-store' })", () => (/dataset\.vicky = 'out'/.test(text('release.js')) ? ['latys2-latest.json'] : [])], // (asked for only once LATYS 2 is out)
  ['v.src = `house/vicky/${job.name}.mp4`', () => all(['house/vicky/'], HER, ['.mp4'])], ["i.src = 'house/vicky/still.webp'", () => ['house/vicky/still.webp']],
  // the guide's films
  ['`media/films/${id}.${ext}`', () => all(['media/films/'], guide(), ['.mp4', '.jpg', '.vtt'])],
  ["`house/rooms/still-${place}${l}.webp${place === 'city' ? '?v=2' : ''}`", () => all(['house/rooms/still-'], places, ['', '-l'], ['.webp'])],
  ["i.src = at(id, 'jpg')", () => []], ["p.src = at(id, 'jpg')", () => []], ["film.src = at(id, 'mp4')", () => []], ["fetch(at(id, 'vtt'))", () => []], ['i.src = url(place)', () => []], ['p.src = url(place)', () => []],
  ["i.srcset = `${url(place)} 2560w, ${url(place, '-l')} 4640w`", () => []], ["film.poster = ''", () => []]
]
for (const f of js) {
  let t = text(f).replace(/^\s*(?:\/\/|\*|\/\*\*?).*$/gm, '')
  for (const [s, to] of BUILT) if (t.includes(s)) { t = t.replaceAll(s, ' '); for (const x of to()) ask(x, f) }
  t = t.replace(/\bfetch\((?:0|i|i \+ 1)?\)/g, ' ') // (can.js: functions of its own by that name)
  for (const m of t.matchAll(new RegExp(`\\.(?:src|srcset|poster) = [^;]{0,90}|\\bfetch\\([^;]{0,60}|\\$\\{[^\`'"\\s]*\\.(?:${EXT})\\b|['"]\\.(?:${EXT})['"]`, 'g'))) if (!/^\.src = ''/.test(m[0])) wrong.push(`${f}: makes an address this check does not know: ${m[0]}`)
  for (const m of t.matchAll(new RegExp(`(?<![\\w:/.$}-])(?:\\./)?((?:[\\w-]+/)+[\\w.-]+\\.(?:${EXT}))\\b`, 'g'))) ask(m[1], f)
}
for (const f of css) for (const m of text(f).matchAll(/url\(\s*["']?([^"')]+)/g)) if (!/^(data:|https?:|#)/.test(m[1])) ask(posix.normalize(posix.join(posix.dirname(f), m[1].split(/[?#]/)[0])), f)

const ids = (p) => new Set([...[...text(p).matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]), ...(/house\/guide\.js/.test(text(p)) ? guide() : [])])
for (const p of pages) {
  const t = text(p).replace(/<!--[\s\S]*?-->/g, ''), found = [...t.matchAll(/\b(?:href|src|poster|data-src|data-[a-z]+)="([^"]+)"/g)].map((m) => m[1]).filter((u, i, a) => a.indexOf(u) === i && (/[/#]/.test(u) || new RegExp(`\\.(?:${EXT})(?:\\?|$)`).test(u)))
  for (const m of t.matchAll(/srcset="([^"]+)"/g)) found.push(...m[1].split(',').map((x) => x.trim().split(/\s/)[0]))
  for (const m of t.matchAll(/url\(["']?([^"')]+)/g)) found.push(m[1])
  for (const m of t.matchAll(/https:\/\/latys\.app(\/[^\s"'<>\\]*)/g)) found.push(m[1])
  for (const u of new Set(found)) {
    const own = u.replace(/^https:\/\/latys\.app/, ''); if (/^(?:[a-z][a-z+.-]*:|\/\/)/i.test(own)) continue
    const [path, hash] = own.split('#'), f = posix.normalize(path.split('?')[0].replace(/^\//, '') || (own.startsWith('#') ? p : 'index.html')).replace(/^\.\/?$/, 'index.html'); ask(f, p)
    if (hash && f.endsWith('.html') && files.has(f) && !ids(f).has(hash)) wrong.push(`${p}: #${hash} is no place in ${f}`)
  }
}
const low = new Map([...files].map((f) => [f.toLowerCase(), f]))
for (const [f, by] of [...asked].sort()) if (!files.has(f)) wrong.push(`${f} is not there${low.has(f.toLowerCase()) ? ` (written ${low.get(f.toLowerCase())})` : ''}, asked for by ${[...new Set(by)].join(', ')}`)
for (const w of new Set(wrong)) console.log(w)
console.log(`${asked.size} files asked for by ${pages.length} pages, ${css.length} style sheets, ${js.length} scripts; ${HER.length} films of hers${NEW ? ' in two sizes' : ''}; ${wrong.length ? new Set(wrong).size + ' WRONG' : 'all there'}`)
process.exit(wrong.length ? 1 : 0)
