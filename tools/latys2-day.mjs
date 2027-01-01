// The day LATYS 2 goes out. It changes files in this folder only: it commits nothing and pushes nothing.
//   node tools/latys2-day.mjs pages <release/public-2.0.0>   latys2-terms.html and latys2-privacy.html, and the room her voice needs on the download page
//   node tools/latys2-day.mjs feed <release/public-2.0.0>    LAST, once the installer is on GitHub under its own tag: checks the feed against the
//                                                            finished installer, puts latys2-latest.json here and sets release.js to "out"
// The folder is made by v2/scripts/public/release.mjs in the app's repository: website/ holds the texts and the feed, a folder beside it the installer.
// Version, size and hash come from there and are measured again here. The feed is copied byte for byte, because the owner may have signed it.
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE = process.env.LATYS_SITE ?? join(dirname(fileURLToPath(import.meta.url)), '..')
const [, , step, from] = process.argv
const stop = (t) => { console.error(`Not done: ${t}`); process.exit(1) }
const text = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n')
const site = (f) => join(SITE, f)

/** The few marks the two texts use, as HTML. */
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const line = (t) => esc(t)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/`(.+?)`/g, '<code>$1</code>')
  .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>')
  .replace(/(^|[\s(])([\w.+-]+@[\w-]+\.[a-z]+)/g, '$1<a href="mailto:$2">$2</a>')

const table = ([head, , ...rows]) => `<table><thead><tr>${head.map((x) => `<th>${line(x)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x, i) => `<td data-of="${esc(head[i])}">${line(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
/** (on a phone each row stands as a short block, with its headings) */
const STYLE = `  <style>
    .legal h1 + p { margin-top: 1.125rem; }
    .legal table { width: 100%; border-collapse: collapse; margin: 1.125rem 0; font-size: max(.96875rem, var(--small)); }
    .legal th, .legal td { text-align: left; vertical-align: top; padding: .75rem 1.125rem .75rem 0; border-bottom: 1px solid var(--rule); color: #d9cfbf; overflow-wrap: anywhere; }
    .legal th { color: var(--bark); font-weight: 600; } .legal code { overflow-wrap: anywhere; }
    @media (max-width: 700px) { .legal thead { display: none; } .legal tr { display: block; padding: 14px 0; border-bottom: 1px solid var(--rule); } .legal td { display: block; border: 0; padding: 3px 0; } .legal td::before { content: attr(data-of) ": "; color: var(--bark); } }
  </style>
</head>`

export function html(words) {
  const out = []
  let kind = '', held = []
  const flush = () => {
    if (kind === 'table') out.push(table(held))
    else if (held.length) out.push(kind === 'list' ? `<ul>${held.map((i) => `<li>${line(i)}</li>`).join('')}</ul>` : `<p>${line(held.join(' '))}</p>`)
    held = []; kind = ''
  }
  for (const raw of words.split('\n')) {
    const t = raw.trim(), h = /^(#{1,3}) (.+)$/.exec(t)
    if (!t) { if (kind !== 'list') flush() }
    else if (h) { flush(); out.push(`<h${h[1].length}>${line(h[2])}</h${h[1].length}>`) }
    else if (/^\|.*\|$/.test(t)) { if (kind !== 'table') flush(); kind = 'table'; held.push(t.slice(1, -1).split('|').map((x) => x.trim())) }
    else if (/^- /.test(raw)) { if (kind !== 'list') flush(); kind = 'list'; held.push(t.slice(2)) }
    else if (kind === 'list' && /^\s/.test(raw)) held[held.length - 1] += ` ${t}`
    else { if (kind !== 'text') flush(); kind = 'text'; held.push(t) }
  }
  flush()
  return out.map((x) => `        ${x}`).join('\n')
}

function pages() {
  const shell = text(site('terms.html')), a = shell.indexOf('<article'), b = shell.indexOf('</article>')
  const make = (file, title, about, words) => {
    const open = /\[[^\]]+\](?!\()|<!--|Before release:/.exec(words)
    if (open) stop(`"${title}" still holds an open point: ${words.slice(open.index, open.index + 70)}`)
    const page = `${shell.slice(0, a)}<article class="prose legal">\n${html(words)}\n      ${shell.slice(b)}`
    writeFileSync(site(file), page.replace('</head>', STYLE).replace(/<title>.*<\/title>/, `<title>${title}</title>`).replace(/(<meta name="description" content=")[^"]*/, `$1${about}`))
    console.log(file)
  }
  const terms = text(join(from, 'website', 'terms.txt')).replace(/^The terms of LATYS 2$/m, '# The terms of LATYS 2').replace(/^\d+\. .{3,60}[^.\n]$/gm, '## $&')
  const room = /^- (\d+ GB) free if you want her voice/m.exec(text(join(from, 'website', 'words.md')))?.[1] ?? stop('words.md does not say how much room her voice needs.')
  make('latys2-terms.html', 'The terms of LATYS 2', 'The terms for buying and using LATYS 2.', terms)
  make('latys2-privacy.html', 'LATYS 2 and your privacy', 'What stays on your PC with LATYS 2, and what leaves it.', text(join(from, 'website', 'privacy.md')))
  const page = text(site('download.html')).replace(/<li data-space[^>]*>.*?<\/li>/, `<li data-space>${room} free, if you want her voice.</li>`)
  if (!page.includes(`<li data-space>${room}`)) stop('the download page has no place for the room her voice needs.')
  writeFileSync(site('download.html'), page)
  console.log(`download.html: ${room}`)
}

/** The form the app's updater reads (v2/electron/main/license/updates.ts): six fields, and the older versions under `earlier`. */
export const wrong = (x, first) => !/^\d+\.\d+\.\d+$/.test(x.version) || !/^\d{4}-\d{2}-\d{2}$/.test(x.date)
  || x.url !== `https://github.com/adamj86/LATYS/releases/download/latys2-${x.version}/LATYS2-setup.exe`
  || !(x.bytes > 0) || !/^[0-9a-f]{64}$/.test(x.sha256) || typeof x.notes !== 'string' || x.notes.length > 400
  || (first ? !Array.isArray(x.earlier) || x.earlier.some((y) => wrong(y, false)) : 'earlier' in x)

async function feed() {
  const told = join(from, 'website', 'latys2-latest.json'), d = JSON.parse(text(told))
  const exe = readdirSync(from).map((n) => join(from, n, 'LATYS2-setup.exe')).find((p) => existsSync(p))
  if (wrong(d, true)) stop('latys2-latest.json has not the form the app reads.')
  if (!exe) stop('there is no installer in that folder.')
  if (statSync(exe).size !== d.bytes || createHash('sha256').update(readFileSync(exe)).digest('hex') !== d.sha256) stop('the installer is not the one the feed describes.')
  for (const f of ['latys2-terms.html', 'latys2-privacy.html', 'code.html']) if (!existsSync(site(f))) stop(`${f} is missing: run "pages" first.`)
  if (/data-space hidden/.test(text(site('download.html')))) stop('the download page does not say how much room her voice needs: run "pages" first.')
  const r = await fetch(d.url, { method: 'HEAD' }).catch(() => null), size = Number(r?.headers.get('content-length'))
  if (!r?.ok || size !== d.bytes) stop(`GitHub does not give this installer at ${d.url} (${r ? `${r.status}, ${size} bytes` : 'no answer'}).`)
  const last = await fetch('https://api.github.com/repos/adamj86/LATYS/releases/latest').then((x) => x.json()).catch(() => null)
  if (!/^v\d/.test(last?.tag_name ?? '')) stop(`GitHub's latest release must stay one of LATYS 1 (it is ${last?.tag_name ?? 'unknown'}): LATYS 1 gets its updates there.`)
  const word = text(site('release.js'))
  copyFileSync(told, site('latys2-latest.json'))
  if (word.includes("dataset.vicky = 'soon'")) {
    writeFileSync(site('release.js'), word.replace("dataset.vicky = 'soon'", "dataset.vicky = 'out'"))
    for (const f of readdirSync(SITE).filter((n) => n.endsWith('.html'))) writeFileSync(site(f), text(site(f)).replace(/release\.js\?v=(\d+)/g, (_, n) => `release.js?v=${Number(n) + 1}`))
  }
  console.log(`LATYS 2 ${d.version} is out in this folder. Look at it, commit it, and push it last.`)
}

if (!from || !existsSync(from)) stop('say "pages" or "feed", and the release folder.')
if (step === 'pages') pages()
else if (step === 'feed') await feed()
else stop('say "pages" or "feed", and the release folder.')
