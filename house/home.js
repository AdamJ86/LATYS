// The website opens in the house. Leave it alone and she makes something; type, and she makes yours.
let shown = 0, busy = false, touched = false
const chips = (list) => $('tries').replaceChildren(...list.map(([t, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { touched = true; fn() }; return b }))
async function type(text) { const i = $('ask'); i.value = ''; for (const c of text) { if (touched) return false; i.value += c; await wait(42 + Math.random() * 40) } await wait(500); return !touched }
async function show(kind) {
  if (busy) return
  busy = true; $('ask').value = ''; document.querySelector('.room').classList.add('busy')
  if (KIND[kind].place) room.turn(KIND[kind].place)
  room.model = { kind, look: KIND[kind].look ?? 'quiet', name: '' }; room.past = []; room.say(`${KIND[kind].a}. I’d love to.`); await wait(600)
  await room.gesture(() => room.form('site')); await wait(3000)
  room.say('There it is. If you’d like it different, just say.'); $('ask').placeholder = 'Make it warmer'; stand(kind); editChips(); busy = false; shown++
}
const editChips = () => chips([...(KIND[room.model.kind].edits ?? [['Make it warmer', 'warmer'], ['Another photograph', 'another photo']]).map(([t, x]) => [t, () => edit(x)]), ...(room.past.length ? [['Put it back', back]] : []), ['Make your own', () => { location.href = `try.html?place=${room.place}&idea=` + encodeURIComponent(KIND[room.model.kind].ask) }]])
async function edit(t) { if (busy) return; const a = asked(t); if (!a) return room.say('Try: warmer, larger, darker, another photo, or “call it” and a name.'); busy = true; await room.gesture(() => room.change(a[0])); room.say(a[1]); await wait(1500); editChips(); busy = false }
async function back() { if (busy) return; busy = true; await room.gesture(() => room.back()); room.say('Back the way it was.'); await wait(1500); editChips(); busy = false }
$('ask').addEventListener('pointerdown', () => { if (!shown && !busy) { touched = true; $('ask').value = '' } })
$('talk').onsubmit = (e) => {
  e.preventDefault(); touched = true; const t = $('ask').value.trim() || $('ask').placeholder; $('ask').value = ''
  const y = placeIn(t), k = meant(t)
  if (y && !k) { room.turn(y); room.say(PLACE[y].says) }
  else if (k && (!shown || !asked(t))) show(k)
  else if (shown) /put it back|undo/i.test(t) ? back() : edit(t)
  else room.say('On this page I know six things. In the app, any idea will do.')
}
// One stand, six kinds of work.
const KINDS = { app: ['Apps', 'For phones and the web, designed, built and tested.'], saas: ['SaaS products', 'Sign-ins, dashboards, and the pages that sell them.'], game: ['Games', 'From a first idea to something you can play.'], tool: ['Tools for work', 'The small thing your team keeps wishing for.'], launch: ['Launches', 'The emails, posts and plan that bring people in.'], clay: ['Websites', 'For a studio, a shop, or just for you.'] }
const sizeStand = () => { const n = $('stand').querySelectorAll('.in'); n.forEach((e) => { e.style.transform = `scale(${$('stand').clientWidth / 770})` }) }
let onStand = ''
function stand(kind) {
  if (!KINDS[kind] || kind === onStand) return; onStand = kind
  for (const b of $('kinds').children) { const on = b.dataset.kind === kind; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1 }
  const d = document.createElement('div'); d.className = 'in'; d.innerHTML = made({ kind, look: KIND[kind].look ?? 'quiet', name: '' }); $('stand').setAttribute('aria-label', `${KINDS[kind][0]}: ${KIND[kind].name}`)
  const old = [...$('stand').children]; $('stand').append(d); sizeStand()
  if (calm || !old.length) return old.forEach((o) => o.remove())
  d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease' }).finished.then(() => old.forEach((o) => o.remove()))
  d.querySelectorAll('.p').forEach((p, i) => p.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 160 + i * 90, easing: EASE, fill: 'backwards' }))
}
$('kinds').append(...Object.entries(KINDS).map(([k, [t, about]]) => { const b = document.createElement('button'); b.type = 'button'; b.role = 'tab'; b.dataset.kind = k; b.innerHTML = `${t}<small><span>${about}</span></small>`; b.onclick = () => stand(k); return b }))
$('kinds').onkeydown = (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const l = [...$('kinds').children], b = l[(l.findIndex((x) => x.dataset.kind === onStand) + d + l.length) % l.length]; b.focus(); b.click() }
new ResizeObserver(sizeStand).observe($('stand')); stand('app')
// Six panes of the same glass: open one and that is where she lives.
$('panes').replaceChildren(...Object.entries(PLACE).map(([k, p]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pane'; b.innerHTML = `<img src="house/rooms/pane-${k}.webp?v=4" alt="" loading="lazy" /><span>${p.name}</span>`; b.onclick = () => { touched = true; document.getElementById('top').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); room.turn(k); room.say(p.says) }; return b }))
open_(new URLSearchParams(location.search).get('place')); chips(SHOWN.map((k) => [KIND[k].a, () => show(k)]))
;(async () => { if (calm || innerWidth <= 860) return; await wait(10000); if (!touched && (await type('An app for runners'))) show('app') })()
