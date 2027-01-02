// Her films. Each hangs in the place it was filmed in; her words stand under it as she says them, and can be read and pressed.
(() => {
  // id, title, place, one line. The files: media/films/<id>.mp4, .vtt, .jpg
  const FILMS = [
    ['install', 'Come in', 'winter', 'Getting LATYS, and what to press when Windows asks.'],
    ['setup', 'Set up once', 'spring', 'Who she thinks with, your microphone, one folder.'],
    ['hello', 'Meet Vicky', 'winter', 'Say hello. She’ll take it from there.'],
    ['first', 'Make your first thing', 'summer', 'From one sentence to three looks to choose from.'],
    ['watch', 'Watch it come together', 'summer', 'Who’s building it, who tries it out, and how it looks on a phone.'],
    ['change', 'Change it by asking', 'autumn', 'Bigger. Warmer. Put it back.'],
    ['talk', 'Just talk', 'autumn', 'A real conversation. You can interrupt her.'],
    ['yours', 'You make the calls', 'keep', 'A plan, a team, a monthly cost: it all waits for your yes.'],
    ['house', 'Make the house yours', 'winter', 'Four seasons, a keep, a city. Or a place of your own, just by asking.'],
    ['connect', 'Say it, see it, send it', 'spring', 'Connect what you use, and tell people about what you made.'],
    ['bigger', 'Bigger things', 'city', 'A launch week, and a short film in your own voice.'],
    ['closer', 'When you want to look closer', 'city', 'The files, the changes, the plan. Only if you’re curious.']
  ]
  const $ = (id) => document.getElementById(id), film = $('film'), says = $('says'), show = $('showing'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const at = (id, ext) => `media/films/${id}.${ext}?v=2`, clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
  let now = -1, cues = [], sky = null, drawing = 0

  const secs = (t) => t.split(':').reduce((a, b) => a * 60 + parseFloat(b), 0)
  const read = (vtt) => vtt.replace(/\r/g, '').split('\n\n').map((b) => { const m = /([\d:.]+) --> ([\d:.]+).*\n([\s\S]+)/.exec(b); return m && { from: secs(m[1]), to: secs(m[2]), text: m[3].replace(/<[^>]+>/g, '').replace(/\n/g, ' ').trim() } }).filter(Boolean)
  const url = (place, l = '') => `house/rooms/still-${place}${l}.webp${place === 'city' ? '?v=2' : ''}` // (the city's pictures are newer: ?v= as on the other pages)

  function hang(place) {
    if (sky?.dataset.place === place) return
    const i = new Image(); i.className = 'sky'; i.alt = ''; i.dataset.place = place
    i.sizes = '(max-width: 860px) 640px, max(100vw, 235vh)'; i.srcset = `${url(place)} 2560w, ${url(place, '-l')} 4640w`; i.src = url(place)
    i.decode().catch(() => {}).then(() => { if (FILMS[now][2] !== place) return; const old = sky; show.prepend(i); i.getBoundingClientRect(); i.classList.add('on'); sky = i; document.body.dataset.place = place; if (old) setTimeout(() => old.remove(), 1500) })
  }

  const links = FILMS.map(([id, title, place]) => {
    const a = document.createElement('a'), i = new Image(); a.href = `#${id}`; a.draggable = false; i.alt = ''; i.draggable = false; i.src = at(id, 'jpg'); i.onerror = () => { i.onerror = null; i.src = url(place) }
    a.append(i, title); $('reel').append(a); return a
  })

  async function open(i, play) {
    if (i === now) { if (play) film.play().catch(() => {}); return }
    now = i; const [id, title, place, line] = FILMS[i]
    show.classList.remove('playing', 'dim'); film.pause(); film.src = at(id, 'mp4'); film.poster = ''
    $('title').textContent = title; $('line').textContent = line; says.textContent = ''; $('clock').textContent = ''; $('at').value = 0; $('at').style.setProperty('--at', '0%')
    const p = $('poster'); p.onerror = () => { p.onerror = null; p.src = url(place) }; p.src = at(id, 'jpg')
    links.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))
    const reel = $('reel'), a = links[i]; reel.scrollTo({ left: a.offsetLeft - (reel.clientWidth - a.clientWidth) / 2, behavior: calm ? 'auto' : 'smooth' })
    hang(place); if (play) film.play().catch(() => {})
    cues = []; const r = await fetch(at(id, 'vtt')).catch(() => null), t = r?.ok ? await r.text() : ''; if (now !== i) return
    cues = read(t); $('read').hidden = !cues.length
    $('words').replaceChildren(...cues.flatMap((c, k) => { const b = document.createElement('span'); b.role = 'button'; b.tabIndex = 0; b.textContent = c.text; b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); b.click() } }; b.onclick = () => { film.currentTime = c.from + .01; film.play().catch(() => {}); show.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) }; c.word = b; return k ? [' ', b] : [b] }))
    tell()
  }

  let said = null
  function tell() {
    const t = film.currentTime, d = film.duration || 0, c = cues.find((q) => t >= q.from && t < q.to) ?? null
    $('at').style.setProperty('--at', `${d ? t / d * 100 : 0}%`); if (document.activeElement !== $('at') || !film.paused) $('at').value = d ? Math.round(t / d * 1000) : 0
    $('at').setAttribute('aria-valuetext', `${clock(t)} of ${clock(d)}`); const k = d ? `${clock(t)} of ${clock(d)}` : ''; if ($('clock').textContent !== k) $('clock').textContent = k
    if (c === said) return; said?.word?.removeAttribute('aria-current'); said = c; c?.word?.setAttribute('aria-current', 'true'); says.textContent = c?.text ?? ''
  }
  const run = () => { tell(); drawing = film.paused ? 0 : requestAnimationFrame(run) }

  film.onplay = () => { show.classList.add('playing', 'dim'); $('play').textContent = 'Pause'; if (!drawing) run() }
  film.onpause = () => { show.classList.remove('dim'); $('play').textContent = film.ended ? 'Again' : 'Go on' }
  film.onloadedmetadata = film.onseeked = tell
  film.onended = () => { if (now < FILMS.length - 1) go(now + 1, true) }
  const toggle = () => film.paused ? film.play().catch(() => {}) : film.pause()
  const go = (i, play) => { history.replaceState(null, '', `#${FILMS[i][0]}`); void open(i, play) }
  $('open').onclick = $('play').onclick = film.onclick = toggle
  $('at').oninput = (e) => { if (film.duration) film.currentTime = e.target.value / 1000 * film.duration }
  $('sound').onclick = () => { film.muted = !film.muted; $('sound').textContent = film.muted ? 'Sound on' : 'Sound off' }
  $('whole').onclick = () => (film.requestFullscreen ?? film.webkitEnterFullscreen)?.call(film)
  addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === ' ' && !e.target.closest('button, a')) { e.preventDefault(); toggle() } else if (e.key === 'ArrowRight' && now < FILMS.length - 1) go(now + 1, !film.paused); else if (e.key === 'ArrowLeft' && now) go(now - 1, !film.paused) })

  // the strip: drag it, or turn the wheel over it
  const reel = $('reel'); let from = null, moved = false
  reel.onpointerdown = (e) => { if (e.pointerType === 'mouse') { from = { x: e.clientX, s: reel.scrollLeft }; moved = false } }
  addEventListener('pointermove', (e) => { if (!from) return; const d = e.clientX - from.x; if (!moved && Math.abs(d) < 5) return; moved = true; reel.classList.add('held'); reel.scrollLeft = from.s - d })
  addEventListener('pointerup', () => { from = null; setTimeout(() => { moved = false; reel.classList.remove('held') }) })
  reel.addEventListener('click', (e) => { const i = links.indexOf(e.target.closest('a')); if (i < 0) return; e.preventDefault(); if (!moved) go(i, true) })

  const named = () => Math.max(0, FILMS.findIndex(([id]) => `#${id}` === location.hash))
  addEventListener('hashchange', () => void open(named(), false)); void open(named(), false)
})()
