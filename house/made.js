// What Vicky makes on this website: apps, software, games, tools, launches and websites. One small record (name, kind, look) makes every piece.
const rows = (list, f) => list.map(f).join('')
const LAKE = 'M22 66 C30 34 62 22 92 30 S146 20 158 52 150 98 118 104 84 92 62 104 16 98 22 66Z'
function drawApp(m, name, k) {
  const map = `<svg viewBox="0 0 180 124" aria-hidden="true"><g fill="none" stroke="currentColor" opacity=".16">${rows([1.34, 1.2, 1.07], (s) => `<path transform="translate(90 64) scale(${s}) translate(-90 -64)" d="${LAKE}" vector-effect="non-scaling-stroke"/>`)}</g><path d="${LAKE}" fill="currentColor" opacity=".07"/><path class="way" d="${LAKE}" fill="none" stroke="var(--on)" stroke-width="2.6" stroke-linecap="round" pathLength="100"/><circle cx="22" cy="66" r="4.4" fill="var(--on)"/></svg>`
  return `${photo(m)}<div class="p say"><strong>${name}</strong><h3>${k.head}</h3><p>${k.sub}</p></div>
  <div class="phone two p"><small>This week</small><h4>31.4 km</h4><div class="bars">${rows([['M', 0], ['T', 54], ['W', 38], ['T', 0], ['F', 66], ['S', 30], ['S', 96]], ([d, h]) => `<i><b style="height:${h}%"></b>${d}</i>`)}</div><ul><li><span>Pace</span><span>5:24</span></li><li><span>Longest</span><span>12.1 km</span></li><li><span>Rest</span><span>Thursday</span></li></ul></div>
  <div class="phone one p"><small>Today, 4 pm</small><h4>Easy, around the lake</h4>${map}<ul><li><span>Distance</span><span>8.2 km</span></li><li><span>Weather</span><span>Dry until five</span></li></ul><em>Start</em></div>`
}
function drawSaas(m, name) {
  const past = 'M0 92 C40 86 60 60 96 66 S150 96 188 74 240 40 284 48', next = 'M284 48 C320 54 344 84 380 88 S436 108 470 118'
  return `<nav class="p"><strong>${name}</strong><b>Overview</b><span>Invoices</span><span>Customers</span><span>Forecast</span><span>Team</span></nav>
  <main><header class="p"><h3>You’re fine until June.</h3><p>Two late invoices would carry you to August.</p></header>
  <div class="nums p"><div><span>In the bank</span><b>$184,200</b></div><div><span>Coming in</span><b>$42,650</b></div><div><span>Going out</span><b>$38,900</b></div></div>
  <svg class="p" viewBox="0 0 470 150" preserveAspectRatio="none" aria-hidden="true"><path d="${past} L284 150 L0 150Z" fill="var(--on)" opacity=".12"/><path d="M0 128H470" stroke="currentColor" opacity=".25" vector-effect="non-scaling-stroke"/><path d="${past}" fill="none" stroke="var(--on)" stroke-width="2.2" vector-effect="non-scaling-stroke"/><path d="${next}" fill="none" stroke="var(--on)" stroke-width="2.2" stroke-dasharray="3 6" vector-effect="non-scaling-stroke"/></svg><div class="months p">${rows(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'], (x) => `<span>${x}</span>`)}</div>
  <ul class="p"><li><span>Harlow and Sons</span><span>9 days late</span><b>$12,400</b></li><li><span>Fenwick Studio</span><span>Due Friday</span><b>$6,250</b></li></ul></main>`
}
function drawGame(m, name) {
  return `${photo(m)}<div class="p title"><h3>${name}</h3><p>Cross before the tide turns.</p></div><ul class="p menu"><li class="on">Continue</li><li>New crossing</li><li>Journal</li><li>Settings</li></ul><div class="p tide"><span>High tide</span><b>9:04</b><i><u></u></i></div>`
}
function drawTool(m, name) {
  const jobs = [['Heron', 'New rudder', 'Mara', 'Today', 1], ['Low Moon', 'Hull and paint', 'Idris', 'Thursday', 1], ['Petrel', 'Engine service', 'Mara', 'Friday', 1], ['Anna B', 'Waiting for a part', 'Jo', 'Next week', 0], ['Kittiwake', 'Mast check', 'Idris', 'Next week', 1], ['Drift', 'Winter storage', 'Jo', 'April', 1]]
  return `<header class="p"><strong>${name}</strong><span>Jobs</span><span>Boats</span><span>Owners</span><em>Add a boat</em></header><section class="p"><h3>Nine boats out by Friday.</h3><table>${rows(jobs, ([b, j, w, d, ok], i) => `<tr${i === 1 ? ' class="on"' : ''}><td>${b}</td><td>${j}</td><td>${w}</td><td${ok ? '' : ' class="late"'}>${d}</td></tr>`)}</table></section>
  <aside class="p">${photo(m)}<h4>Low Moon</h4><p>Second coat goes on tomorrow. Dry by Thursday noon.</p><em>Text the owner</em></aside>`
}
function drawLaunch(m, name, k) {
  return `<header class="p"><strong>${name}</strong><h3>Launch week</h3><p>${k.sub}</p></header>
  <div class="mail p">${photo(m)}<small>Email, Tuesday 9 am</small><h4>${k.head}</h4><p>The first hundred runners get the app free for a year.</p><em>${k.do}</em></div>
  <div class="shots"><figure class="p">${photo(m, true)}<figcaption>Six easy kilometers.</figcaption></figure><figure class="p dark"><b>8.2</b><figcaption>km, already planned.</figcaption></figure><figure class="p">${photo(m)}<figcaption>Rain at five. Go at four.</figcaption></figure></div>
  <ol class="p">${rows([['Mon', 'Teaser'], ['Tue', 'Email'], ['Wed', 'Post'], ['Thu', 'Launch'], ['Fri', 'Thanks']], ([d, t]) => `<li${t === 'Launch' ? ' class="on"' : ''}><span>${d}</span>${t}</li>`)}</ol>`
}
const KIND = {
  clay: { ask: 'my pottery studio', a: 'A website', look: 'quiet', name: 'Low Tide', trade: 'Ceramics', head: 'Made slowly, used every day.', sub: 'Stoneware, thrown and fired in small batches.', list: [['Everyday bowl', '$38'], ['Pair of cups', '$54'], ['Tall bottle', '$120']], posts: ['The kiln opens on Saturday.', 'Four bowls, one table.', 'Glazed in ash and iron.'], do: 'Visit the studio', at: ['28% 50%', '50% 50%'] },
  wax: { ask: 'my candle business', a: 'A candle business', name: 'Ember Row', trade: 'Candles', head: 'For the last hour of the day.', sub: 'Beeswax, poured by hand and slow to burn.', list: [['Low candle', '$16'], ['Tall pillar', '$24'], ['An evening of six', '$88']], posts: ['Dusk comes at five now.', 'One candle, one long bath.', 'Poured on Tuesday.'], do: 'Shop the evening', at: ['50% 50%', '30% 50%'] },
  stem: { ask: 'my flower shop', a: 'A flower shop', name: 'Long Stem', trade: 'Flowers', head: 'Cut this morning.', sub: 'Branches and seasonal flowers, brought to your door.', list: [['A branch a week', '$45'], ['One tall vase, filled', '$70'], ['A table for twelve', '$190']], posts: ['First blossom of the year.', 'White branches, one vase.', 'Weddings from April.'], do: 'Order for Friday', at: ['64% 50%', '45% 50%'] },
  game: { ask: 'a video game', a: 'A game', name: 'Saltkeep', trade: 'A game for one long night', shop: 'Play', place: 'keep', look: 'open', head: 'Cross before the tide turns.', sub: 'A quiet adventure about a castle, a boat and the sea between.', posts: ['The first hour is free.', 'Someone left a lamp on.', 'High tide is at nine.'], do: 'Watch the trailer', at: ['40% 50%', '50% 60%'], draw: drawGame },
  app: { ask: 'an app for runners', a: 'An app', name: 'Paceline', trade: 'A running app', place: 'summer', look: 'open', pic: 'lake', head: 'Your next run, already planned.', sub: 'It learns your pace, checks the weather and finds the way.', posts: ['Six easy kilometers.', 'Rain at five. Go at four.', 'Your longest run yet.'], do: 'Get the app', at: ['50% 50%', '40% 50%'], draw: drawApp, edits: [['Make it warmer', 'warmer'], ['Make it light', 'quiet']] },
  saas: { ask: 'a SaaS product for cash flow', a: 'A SaaS product', name: 'North Quay', trade: 'Cash flow software', place: 'city', look: 'quiet', pic: 'bay', head: 'You’re fine until June.', sub: 'Cash flow software for small companies.', posts: ['Three numbers to know by heart.', 'Your year, on a single page.', 'See June in January.'], do: 'Start free', at: ['50% 50%', '50% 50%'], draw: drawSaas, edits: [['Make it warmer', 'warmer'], ['Make it dark', 'dark']] },
  tool: { ask: 'a tool to track repairs', a: 'A tool for work', name: 'Slipway', trade: 'Jobs for a boatyard', place: 'autumn', look: 'night', pic: 'shore', head: 'Every boat, every job.', sub: 'Who is on what, and when it’s ready.', posts: ['Nine boats out by Friday.', 'No more whiteboard.', 'The owner already knows.'], do: 'Add a boat', at: ['50% 50%', '50% 50%'], draw: drawTool, edits: [['Make it warmer', 'warmer'], ['Make it light', 'quiet']] },
  launch: { ask: 'a launch for my app', a: 'A launch', name: 'Paceline', trade: 'Launch week', place: 'spring', look: 'quiet', pic: 'lake', head: 'Run the lake by June.', sub: 'The plan is ready. You choose what goes out.', posts: ['Six easy kilometers.', 'Rain at five. Go at four.', 'Your longest run yet.'], do: 'Join the first hundred', at: ['50% 50%', '40% 50%'], draw: drawLaunch, edits: [['Make it warmer', 'warmer'], ['Make it dark', 'dark']] },
}
/** The six on show, in this order. (Candles and flowers are still here for anyone who asks.) */
const SHOWN = ['app', 'saas', 'game', 'tool', 'launch', 'clay']
const LOOKS = { quiet: 'Quiet', open: 'Open', night: 'Night' }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const photo = (m, second) => { const b = !!m.swap !== !!second; return `<div class="ph" style="background-image:url(house/photos/photo-${KIND[m.kind].pic ?? m.kind}${b ? 2 : ''}.webp);background-position:${KIND[m.kind].at[b ? 1 : 0]}"></div>` }
/** One made thing. `what`: site | print | posts | card */
function made(m, what = 'site') {
  const k = KIND[m.kind], name = esc(m.name || k.name), cls = `mk ${what} ${m.look}${m.big ? ' big' : ''}${m.warm ? ' warm' : ''}`
  if (what === 'site' && k.draw) return `<div class="mk ui ${m.kind} ${m.look}${m.big ? ' big' : ''}${m.warm ? ' warm' : ''}">${k.draw(m, name, k)}</div>`
  if (what === 'site') return `<div class="${cls}">${photo(m)}<header class="p"><strong>${name}</strong><span>${m.prices === false ? '' : k.shop ?? 'Shop'}</span><span>About</span></header><div class="p say"><h3>${k.head}</h3><p>${k.sub}</p></div>${m.prices === false ? '' : `<ul class="p">${k.list.map(([a, b]) => `<li><span>${a}</span><span>${b}</span></li>`).join('')}</ul>`}<em class="p">${k.do}</em></div>`
  if (what === 'print') return `<div class="${cls}">${photo(m)}<div class="p foot"><h3>${k.head}</h3><strong>${name}</strong><span>${k.trade}</span></div></div>`
  if (what === 'posts') return `<div class="${cls}">${k.posts.map((t, i) => `<div class="p post">${photo(m, i === 1)}<p>${t}</p></div>`).join('')}</div>`
  return `<div class="${cls}">${photo(m, true)}<strong>${name}</strong><span>${k.trade}</span></div>`
}
