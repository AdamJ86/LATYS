// Step into the house: one question at a time, then the thing itself.
let step = 'start', onType = null, early = '' // (early: asked while she is still making it; done as soon as she has)
const chips = (list) => $('tries').replaceChildren(...list.map(([t, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = fn; return b }))
const btn = (t, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = fn; return b }
const field = (ph, go) => { $('ask').value = ''; $('ask').placeholder = ph; $('go').textContent = go }
function ask(text, ...answers) {
  $('big').hidden = false; $('big').textContent = text
  if (!calm) $('big').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: EASE })
  $('answers').className = 'answers'; $('answers').replaceChildren(...answers)
  if (!calm) [...answers].forEach((b, i) => b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 200 + i * 130, fill: 'backwards' }))
}
function start() {
  step = 'start'; room.clear(); room.say('')
  ask(room.hung.length ? 'What’s next?' : 'What are we making today?')
  field('An app for runners', 'Begin')
  chips(SHOWN.map((k) => [KIND[k].a, () => begin(k)]))
  onType = (t) => { const k = meant(t); if (k) begin(k); else room.say('On this page I know six things. In the real app, any idea will do. Pick one below.') }
}
function begin(kind) {
  room.model = { kind, look: 'quiet', name: '' }; room.past = []; if (KIND[kind].place) room.turn(KIND[kind].place)
  step = 'name'
  ask('What is it called?', btn(`Choose a name for me`, () => named(KIND[kind].name)))
  room.say(`${KIND[kind].a}. Two questions, then I’ll make it.`)
  her.play('nod'); field(KIND[kind].name, 'Next'); chips([['Start again', start]])
  onType = named; $('ask').focus({ preventScroll: true })
}
function named(name) {
  room.model.name = name.slice(0, 28); step = 'look'
  ask('Which feels most like you?')
  $('answers').className = 'answers looks'
  $('answers').replaceChildren(...Object.entries(LOOKS).map(([k, t]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'look'; b.innerHTML = `<span><span class="in">${made({ ...room.model, look: k })}</span></span><b>${t}</b>`; b.onclick = () => looked(k); return b }))
  $('answers').querySelectorAll('.look').forEach((l, i) => { if (!calm) l.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: i * 140, easing: EASE, fill: 'backwards' }) })
  room.say(`${room.model.name}. Lovely. Point at the one you like.`)
  field('Or say it: quiet, open or night', 'Next'); onType = (t) => { const a = asked(t); looked(a?.[0].look ?? 'quiet') }
}
function looked(look) { room.model.look = look; make() }
async function make() {
  step = 'making'
  $('big').hidden = true; $('answers').replaceChildren(); chips([]); room.say('Watch.')
  await room.gesture(() => room.form('site'))
  await wait(3000)
  room.say(`Here’s ${room.model.name}. Tell me what to change, in your own words.`)
  editing(); if (early) { const t = early; early = ''; onType(t) }
}
function editing() {
  step = 'edit'
  field('Make it warmer', 'Change it')
  const c = [['Make it warmer', () => edit('warmer')], ['Larger words', () => edit('bigger')], ...(KIND[room.model.kind].draw ? [] : [['Another photograph', () => edit('another photo')]])]
  if (room.past.length) c.push(['Put it back', back])
  c.push([{ site: 'Put it online', print: 'Print it', posts: 'Post them' }[room.what], online]); c.push(['Keep it', keep])
  chips(c); onType = (t) => (/put it back|undo/.test(t.toLowerCase()) ? back() : /online|publish/.test(t.toLowerCase()) ? online() : edit(t))
}
async function edit(t) {
  const a = asked(t)
  if (!a) return room.say('On this page, try: warmer, larger, darker, another photo, no prices, or “call it” and a name.')
  await room.gesture(() => room.change(a[0])); room.say(a[1]); editing()
}
async function back() { if (!room.past.length) return room.say('That’s how it started.'); await room.gesture(() => room.back()); room.say('Back the way it was.'); editing() }
function online() {
  const [title, about, does] = { site: [`Put ${room.model.name} online?`, 'Anyone with the link will be able to see it. You can take it down whenever you like.', 'Put it online'], print: ['Print this?', 'One sheet, on your own printer.', 'Print it'], posts: ['Post these three?', 'One goes out each morning, Monday to Wednesday, from your own account.', 'Post them'] }[room.what]
  $('yes-h').textContent = title
  $('yes-p').textContent = about
  $('yes-go').textContent = does
  $('yes').hidden = false; $('yes-go').focus()
  room.say('Only you can press this one.')
  $('yes-go').onclick = async () => { $('yes').hidden = true; her.play('nod'); room.say('In the real app it would happen now. This is only the website, so nothing went anywhere.') }
  $('yes-no').onclick = () => { $('yes').hidden = true; room.say('It’s not going anywhere.') }
}
async function keep() {
  await room.hang(); room.clear()
  const m = room.model, next = [['site', 'A website'], ['print', 'A print for the window'], ['posts', 'A week of posts']].filter(([w]) => !room.hung.includes(w))
  ask(next.length ? 'Kept. What goes with it?' : 'That is everything it needs.', ...next.map(([w, t]) => btn(t, async () => { $('big').hidden = true; $('answers').replaceChildren(); room.past = []; room.say('Same name, same look.'); await room.gesture(() => room.form(w)); await wait(1800); editing() })), btn('Something new', start))
  chips([]); room.say('')
  const first = next[0]; field(first ? first[1] : 'Something new', 'Make it')
  onType = (t) => { const b = [...$('answers').children]; (b.find((x) => x.textContent.toLowerCase().split(' ').some((w) => w.length > 4 && t.toLowerCase().includes(w))) ?? b[0]).click() }
}
$('talk').onsubmit = (e) => { e.preventDefault(); const t = $('ask').value.trim() || $('ask').placeholder; $('ask').value = ''; const y = placeIn(t); if (y && step !== 'name') { room.turn(y); room.say(PLACE[y].says); return } if (step === 'making') early = t; else onType?.(t) }
room.onopen = () => { $('big').hidden = true; $('answers').replaceChildren(); editing() }
const idea = new URLSearchParams(location.search).get('idea')
open_(new URLSearchParams(location.search).get('place')); start()
if (idea) { const k = meant(idea); if (k) begin(k) }
