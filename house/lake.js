// The water outside: it moves, the mist drifts, and one place gives way to the next through the mist.
const lake = {
  c: document.getElementById('lake'), cut: '', box: [0, 0, 0], tex: {}, from: '', to: '', at: 0, dur: 1, every: 1, turnOf: 0,
  open() {
    this.g = this.c.getContext('webgl', { alpha: false, antialias: false }); if (!this.g) return
    this.ready = this.make()
    // (a phone or a busy PC may take the graphics card away and hand it back later: the still view shows meanwhile, and the water starts again)
    this.c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.gone = true; this.c.classList.remove('on') })
    this.c.addEventListener('webglcontextrestored', async () => { const p = this.to; this.gone = false; this.tex = {}; this.from = this.to = ''; this.at = 0; this.ready = this.make(); await this.need(p); this.turn(p, 1) })
  },
  /** (The graphics card's own code is made beside the page, and nothing asks for it before it is done: asking makes the whole page wait, about a tenth of a second.) */
  async make() {
    const g = this.g, beside = g.getExtension('KHR_parallel_shader_compile'); this.u = null
    const p = g.createProgram(), all = [], sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); all.push(o); g.attachShader(p, o) }
    sh(g.VERTEX_SHADER, 'attribute vec2 a; uniform vec4 C; varying vec2 u; void main(){ u = C.xy + C.zw*vec2(a.x*.5+.5, .5-a.y*.5); gl_Position = vec4(a,0.,1.); }')
    sh(g.FRAGMENT_SHADER, `precision highp float; varying vec2 u; uniform vec4 C; uniform sampler2D A,B,WA,WB; uniform float t,k,ha,hb; uniform vec4 MA,MB;
      float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 p){ return n(p)*.5+n(p*2.03+7.1)*.27+n(p*4.1+3.7)*.15+n(p*8.3)*.08; }
      vec3 see(sampler2D T, sampler2D W, vec4 M, float my){
        float w=texture2D(W,u).r, d=clamp((u.y-my-.02)*2.2,.12,1.);
        float r=n(vec2(u.x*26.,u.y*190.-t*.55))+n(vec2(u.x*41.+t*.18,u.y*330.-t*.9))-1.;
        vec2 o=vec2(r*.0021,r*.0042)*d*w; vec3 c=texture2D(T,(u+o-C.xy)/C.zw).rgb;
        c+=w*pow(max(0.,n(vec2(u.x*70.+t*.2,u.y*420.-t*1.1))-.55),2.)*.22*smoothstep(.25,.75,dot(c,vec3(.33)));
        float f=fb(vec2(u.x*3.2-t*.012,u.y*7.+t*.006))*exp(-pow((u.y-my)/.13,2.)); return mix(c,M.rgb*(.55+.45*dot(c,vec3(.33))),clamp(f*M.a*1.5,0.,.8)); }
      void main(){ vec3 a=see(A,WA,MA,ha); if(k>0.){ float e=smoothstep(0.,.55,k*1.55-fb(u*vec2(4.,3.)+t*.02)); a=mix(a,see(B,WB,MB,hb),e); a+=.10*k*(1.-k)*4.*vec3(1.,.96,.9)*fb(u*3.+t*.05); }
        a+=(h(u*vec2(1931.,877.)+fract(t))-.5)*.012; gl_FragColor=vec4(a,1.); }`)
    g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); while (beside && !g.isContextLost() && !g.getProgramParameter(p, beside.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 12))
    if (g.isContextLost()) return
    if (!g.getProgramParameter(p, g.LINK_STATUS)) console.error(all.map((o) => g.getShaderInfoLog(o)).join(' '), g.getProgramInfoLog(p)); g.useProgram(p)
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.viewport(0, 0, this.c.width, this.c.height)
    this.u = Object.fromEntries(['A', 'B', 'WA', 'WB', 'C', 't', 'k', 'ha', 'hb', 'MA', 'MB'].map((n) => [n, g.getUniformLocation(p, n)])); ['A', 'B', 'WA', 'WB'].forEach((n, i) => g.uniform1i(this.u[n], i)); this.see(this.c.closest('.room').clientWidth, this.c.closest('.room').clientHeight)
  },
  /** The size of picture this window needs: never drawn larger than it is, never heavier than it must be. */
  size() { const w = this.c.width; return w <= 1920 ? '-s' : w <= 3072 ? '' : w <= 5400 ? '-l' : '-xl' },
  /** On a phone the view is only the part behind its window: `cut` says which (PHONE), and everything is fetched again when that changes. */
  async part(cut) {
    if (cut === this.cut) return
    this.cut = cut; const s = this.c.style, b = this.c.parentElement.style; [s.left, s.top, s.width, s.height] = cut ? [PHONE[cut][0] + 'px', '-10px', PHONE[cut][1] + 'px', '610px'] : ['', '', '', '']
    b.backgroundPosition = cut ? `${PHONE[cut][0]}px -10px` : ''; b.backgroundSize = cut ? `${PHONE[cut][1]}px 610px` : ''; if (!this.to) return
    const p = this.to; b.backgroundImage = `url(${picture('view', p, cut || '-s')})`; if (!this.g || this.gone) return
    this.c.classList.remove('on'); for (const t of Object.values(this.tex)) t.got.forEach((x) => x && this.g.deleteTexture(x)); this.tex = {}; this.from = this.to = ''; this.at = 0; await this.need(p); if (!this.to && this.cut === cut) this.turn(p, 1)
  },
  /** The view and its water, fetched the first time that place is asked for; `size`: a light one first, the sharp one after. */
  async need(place, size = this.size()) {
    const t = (this.tex[place] ??= { got: [null, null], size: '' }), rank = { '-s': 1, m: 2, '-l': 3, '-xl': 4 }; if (this.cut) size = this.cut
    if (t.size && (t.size === (size || 'm') || rank[size || 'm'] <= rank[t.size])) return t
    const [v, w] = await Promise.all([this.load(picture('view', place, size)), t.got[1] ?? this.load(picture('water', place)), this.ready]); if (!v) return t
    const old = t.got[0]; t.got = [v, w]; t.size = size || 'm'; if (this.to && !this.gone) this.bind(); if (old) this.g.deleteTexture(old); return t
  },
  async load(src) {
    const b = await (await fetch(src)).blob(), g = this.g; if (!g) return null
    const i = await createImageBitmap(b)
    const x = g.createTexture(); g.activeTexture(g.TEXTURE4); g.bindTexture(g.TEXTURE_2D, x); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, i); i.close()
    for (const [a, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, v)
    return x
  },
  bind() {
    const g = this.g, [a, b] = [this.tex[this.from].got, this.tex[this.to].got]; [a[0], b[0], a[1], b[1]].forEach((x, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, x) })
    for (const [n, m, h] of [[this.from, 'MA', 'ha'], [this.to, 'MB', 'hb']]) { g.uniform4fv(this.u[m], PLACE[n].mist.slice(0, 4)); g.uniform1f(this.u[h], PLACE[n].mist[4]) }
  },
  turn(place, ms) {
    this.c.parentElement.style.backgroundImage = `url(${picture('view', place, this.cut || '-s')})`; if (!this.g) return
    if (this.gone) { this.to = place; return }
    if (!this.u) { this.ready.then(() => this.u && this.turn(place, ms)); return }
    if (!this.to) { this.from = this.to = place; this.bind(); this.frame(performance.now()); this.c.classList.add('on'); return }
    this.from = this.to; this.to = place; this.at = performance.now(); this.dur = ms; this.bind()
  },
  /** Only what the window shows is drawn (the view reaches well past it). */
  see(w, h) {
    const g = this.g, [left, bottom, width] = this.box, k = this.c.width / width; if (!g || !this.u || !width) return
    g.uniform4fv(this.u.C, this.cut ? [(PHONE[this.cut][0] + 612) / 2664, 125 / 1135, PHONE[this.cut][1] / 2664, 610 / 1135] : [0, 0, 1, 1])
    const x = Math.max(0, -left - 40) * k, y = Math.max(0, bottom - h - 24) * k; g.enable(g.SCISSOR_TEST); g.scissor(x, y, Math.min(this.c.width - x, (w + 80) * k), Math.min(this.c.height - y, (h + 48) * k))
  },
  frame(now) {
    if (!this.g || this.gone || !this.to || (++this.turnOf % this.every && !this.at)) return
    let k = this.at ? Math.min(1, Math.max(0, (now - this.at) / this.dur)) : 0; if (k === 1) { this.from = this.to; this.at = 0; this.bind(); k = 0 }
    this.g.uniform1f(this.u.t, calm ? 0 : (now / 1000) % 3600); this.g.uniform1f(this.u.k, k * k * (3 - 2 * k)); this.g.drawArrays(this.g.TRIANGLES, 0, 3)
  },
}
