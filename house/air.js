// What is in the air of each place: blossom, warm dust, leaves, snow. Far ones are outside the glass; a few near ones pass the lens, out of focus.
const air = {
  far: document.getElementById('air-far'), near: document.getElementById('air-near'), list: [], season: '', art: {},
  draw(kind) {
    if (this.art[kind]) return this.art[kind]
    const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.translate(48, 48)
    if (kind === 'petal' || kind === 'leaf') {
      const g = x.createLinearGradient(-30, 0, 34, 0); (kind === 'petal' ? ['#c99aa2', '#f2d9da'] : ['#6e2c0c', '#d98436']).forEach((s, i) => g.addColorStop(i, s)); x.fillStyle = g; x.filter = 'blur(2.4px)'
      x.beginPath(); if (kind === 'petal') { x.moveTo(-34, 0); x.bezierCurveTo(-18, -30, 24, -28, 34, -7); x.quadraticCurveTo(26, 0, 34, 7); x.bezierCurveTo(24, 28, -18, 30, -34, 0) } else { x.moveTo(-38, 0); x.bezierCurveTo(-14, -26, 14, -20, 38, 0); x.bezierCurveTo(14, 20, -14, 26, -38, 0) } x.fill()
    } else { const g = x.createRadialGradient(0, 0, 0, 0, 0, 40); const l = kind === 'snow' ? '232,238,247' : '255,214,150'; g.addColorStop(0, `rgba(${l},1)`); g.addColorStop(.35, `rgba(${l},.72)`); g.addColorStop(1, `rgba(${l},0)`); x.fillStyle = g; x.fillRect(-48, -48, 96, 96) }
    return (this.art[kind] = c)
  },
  fit(w, h) { for (const c of [this.far, this.near]) { c.width = w; c.height = h } this.w = w; this.h = h },
  turn(season) {
    this.season = season; for (const p of this.list) p.go = true
    const k = PLACE[season].air, many = Math.max(.5, this.w / 2560)
    for (const near of [false, true]) for (let i = 0; i < (near ? k.near : k.far) * many; i++) { const z = near ? 1 : .35 + Math.random() * .65; this.list.push({ s: season, near, z, x: Math.random() * this.w, y: Math.random() * this.h, r: (k.size[0] + Math.random() * (k.size[1] - k.size[0])) * z * (near && !k.soft ? 5 : 1), a: 0, max: near ? (k.soft ? .5 : .20) : .35 + .55 * z, p: Math.random() * 6.28, v: .6 + Math.random() * .8, go: false }) }
  },
  frame(now) {
    // (with reduced motion it hangs in the air, as in a photograph)
    const dt = calm ? 0 : Math.min(.05, (now - (this.l ?? now)) / 1000); this.l = now
    const F = this.far.getContext('2d'), N = this.near.getContext('2d'), sc = this.h / 900
    F.clearRect(0, 0, this.w, this.h); N.clearRect(0, 0, this.w, this.h)
    this.list = this.list.filter((p) => !(p.go && p.a <= .004))
    for (const p of this.list) {
      const k = PLACE[p.s].air, t = calm ? 0 : now / 1000; p.a += ((p.go ? 0 : p.max) - p.a) * (calm ? 1 : Math.min(1, dt * (p.go ? 2 : .9)))
      p.y += k.fall * p.v * p.z * sc * dt * (p.near && !k.soft ? 3.4 : 1); p.x += (Math.sin(t * .7 * p.v + p.p) * .6 + .55) * k.drift * p.z * sc * dt * (p.near && !k.soft ? 2.4 : 1)
      const m = p.r * sc + 20; if (p.y > this.h + m) { p.y = -m; p.x = Math.random() * this.w } if (p.y < -m) p.y = this.h + m; if (p.x > this.w + m) p.x = -m
      const c = p.near ? N : F, r = p.r * sc, twinkle = k.soft ? .55 + .45 * Math.sin(t * p.v + p.p) : 1
      c.globalAlpha = p.a * twinkle
      if (k.art === 'petal' || k.art === 'leaf') { const a = t * .8 * p.v + p.p, f = .25 + .75 * Math.abs(Math.sin(t * 1.3 * p.v + p.p)); c.setTransform(Math.cos(a) * 1, Math.sin(a) * 1, -Math.sin(a) * f, Math.cos(a) * f, p.x, p.y); c.drawImage(this.draw(k.art), -r, -r, r * 2, r * 2); c.setTransform(1, 0, 0, 1, 0, 0) } else c.drawImage(this.draw(k.art), p.x - r, p.y - r, r * 2, r * 2)
    }
    F.globalAlpha = N.globalAlpha = 1
  },
}
