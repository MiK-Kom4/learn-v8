  // ---------- 命令を1つずつ進める図 ----------
  // spec: { code: [{a:'0x1000', t:'mov edi, 1'} | {label:'add:'}], cells: ['0x0FF8', …]（上が低位）, ptrs: ['rsp','rbp'],
  //         init: { regs: {…}, mem: {番地: '値|説明'}, note }, steps: [{ title, line, regs, mem, note, pre, fly }] }
  // 各ステップは前の状態からの差分。全状態を先に計算しておくので「戻る」ができる
  const machines = []
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const sleep = ms => new Promise(r => setTimeout(r, ms))
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  function machine(el, spec) {
    const CH = 34, ptrs = spec.ptrs || ['rsp'], cells = spec.cells || []
    const states = [{ regs: { ...spec.init.regs }, mem: { ...spec.init.mem }, line: -1, title: '', note: spec.init.note || '', ch: [] }]
    for (const s of spec.steps) {
      const p = states[states.length - 1]
      states.push({ regs: { ...p.regs, ...s.regs }, mem: { ...p.mem, ...s.mem }, line: s.line, title: s.title, note: s.note || '', pre: s.pre, fly: s.fly,
        ch: [...Object.keys(s.regs || {}).map(k => 'reg:' + k), ...Object.keys(s.mem || {}).map(k => 'mem:' + k)] })
    }
    const last = states.length - 1
    const hasAddr = spec.code.some(c => c.a)
    el.innerHTML = `<div class="mc-body${cells.length ? '' : ' no-stack'}">
        <div><div class="mc-h">命令</div><div class="mc-code${hasAddr ? '' : ' no-addr'}">${spec.code.map((c, i) => c.label
          ? `<div class="mc-label">${esc(c.label)}</div>`
          : `<div class="mc-line" data-k="code:${i}" data-i="${i}" data-addr="${c.a || ''}"><span class="m">▶</span><span class="a">${c.a || ''}</span><span>${esc(c.t)}</span></div>`).join('')}</div></div>
        <div><div class="mc-h">レジスタ</div>${Object.keys(states[0].regs).map(r => `<div class="mc-reg" data-k="reg:${r}" data-p="${r}"><b>${r}</b><span></span></div>`).join('')}</div>
        ${cells.length ? `<div><div class="mc-h">${spec.stackTitle || 'スタック'}<small>上が低位アドレス</small></div>
          <div class="mc-stack">${cells.map(a => `<div class="mc-cell" data-k="mem:${a}"><span class="a">${a}</span><span class="v"></span></div>`).join('')}
            ${ptrs.map((p, j) => `<div class="mc-ptr" data-p="${p}" style="--slot:${j}">${p}</div>`).join('')}</div></div>` : ''}
      </div>
      <div class="mc-note"></div>
      <div class="fig-bar"><span class="fig-now"></span>
        <button class="btn icon" data-b="reset" title="最初に戻す">↺</button><button class="btn" data-b="back">◀ 戻る</button>
        <button class="btn primary" data-b="next">次へ ▶</button><button class="btn" data-b="play">自動再生</button></div>`
    const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)]
    const byKey = k => el.querySelector(`[data-k="${k}"]`)
    const now = $('.fig-now'), note = $('.mc-note'), B = Object.fromEntries($$('[data-b]').map(b => [b.dataset.b, b]))

    function draw(st, n, flash) {
      $$('.mc-line').forEach(l => {
        l.classList.toggle('is-run', +l.dataset.i === st.line)
        l.classList.toggle('is-next', !!l.dataset.addr && l.dataset.addr === st.regs.rip)
      })
      $$('.mc-reg').forEach(r => { r.lastElementChild.textContent = st.regs[r.dataset.p] })
      const sp = cells.indexOf(st.regs.rsp)
      $$('.mc-cell').forEach((c, i) => {
        c.classList.toggle('is-used', sp >= 0 && i >= sp)
        const [v, d] = (st.mem[cells[i]] || '').split('|')
        c.lastElementChild.innerHTML = esc(v) + (d ? `<small>${esc(d)}</small>` : '')
      })
      $$('.mc-ptr').forEach(p => {
        const i = cells.indexOf(st.regs[p.dataset.p])
        if (i >= 0) p.style.top = i * CH + 'px'
        p.style.opacity = i >= 0 ? 1 : 0
      })
      if (flash) for (const k of st.ch) { const t = byKey(k); if (!t) continue; t.classList.remove('is-flash'); void t.offsetWidth; t.classList.add('is-flash') }
      now.textContent = n ? `${n}/${last}・${st.title}` : `${last}ステップ・「次へ」で1命令ずつ進む`
      note.textContent = st.note
    }
    // 値の札が from から to へ飛ぶ
    async function flyChip([from, to, label]) {
      const a = byKey(from), b = byKey(to)
      if (!a || !b || reduced.matches) return
      const R = el.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect()
      if (!ra.width || !rb.width) return
      const chip = document.createElement('div')
      chip.className = 'mc-chip'; chip.textContent = label; el.append(chip)
      const at = r => `translate(${(r.left + r.width / 2 - R.left).toFixed(1)}px, ${(r.top + r.height / 2 - R.top).toFixed(1)}px) translate(-50%, -50%)`
      try { await chip.animate([{ transform: at(ra) }, { transform: at(ra), offset: .22 }, { transform: at(rb) }], { duration: 950, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' }).finished } catch {}
      chip.remove()
    }

    let i = 0, busy = false, playing = false, gen = 0
    function ui() {
      B.back.disabled = B.reset.disabled = i === 0
      B.next.disabled = i === last
      B.play.textContent = playing ? '❚❚ 停止' : i === last ? '↻ もう一度' : '自動再生'
    }
    async function next() {
      if (busy || i >= last) return false
      busy = true
      const g = gen, st = states[i + 1]
      if (st.pre) {   // 先に動くレジスタ（pushのrspなど）だけを反映してから、値を飛ばす
        draw({ ...states[i], regs: { ...states[i].regs, ...st.pre }, line: st.line, title: st.title, note: st.note, ch: Object.keys(st.pre).map(k => 'reg:' + k) }, i + 1, true)
        if (!reduced.matches) await sleep(650)
      }
      if (g === gen && st.fly) await flyChip(st.fly)
      busy = false
      if (g !== gen) return false
      i++; draw(st, i, true); ui()
      return true
    }
    function go(to) { gen++; busy = false; playing = false; el.querySelector('.mc-chip')?.remove(); i = to; draw(states[i], i, false); ui() }
    B.next.onclick = () => { playing = false; next() }
    B.back.onclick = () => go(Math.max(0, i - 1))
    B.reset.onclick = () => go(0)
    B.play.onclick = async () => {
      if (playing) { playing = false; return ui() }
      if (i === last) go(0)
      playing = true; ui()
      const g = gen
      while (playing && g === gen && await next()) { if (i < last) await sleep(1300) }
      if (g === gen) { playing = false; ui() }
    }
    draw(states[0], 0, false); ui()
    machines.push({ stop() { if (playing || busy) go(i) } })
  }

  const fig = (id, spec) => { const e = document.getElementById(id); if (e) machine(e, spec) }


  // ---------- リングバッファの図 ----------
  // <div class="figure bp-ui anno-ui rb" id="…"> に対して呼ぶ。init: { cap, start, items: ['A','B',…] }
  function ring(el, init) {
    let st
    const label = n => String.fromCharCode(65 + n % 26)
    function reset() {
      st = { cap: init.cap, start: init.start, size: init.items.length, buf: Array(init.cap).fill(null), live: new Set(), n: init.items.length,
        log: '「追加」で末尾に入れ、「先頭を取り出す」で実行順の先頭を取り出す。' }
      init.items.forEach((v, i) => { const k = (init.start + i) % init.cap; st.buf[k] = v; st.live.add(k) })
    }
    function draw() {
      const tail = (st.start + st.size) % st.cap, full = st.size === st.cap
      el.innerHTML = `<div class="rb-body">
          <div class="rb-slots">${st.buf.map((v, i) => `<div class="rb-slot${st.live.has(i) ? ' is-used' : ''}">
            <span class="i">${i}</span><span class="v">${v ?? ''}</span>
            <span class="m">${i === st.start && st.size ? 'start' : ''}${!full && i === tail ? (i === st.start && st.size ? ' / ' : '') + '次に入る' : ''}</span></div>`).join('')}</div>
          <div class="rb-vars"><span>capacity = <b>${st.cap}</b></span><span>start = <b>${st.start}</b></span><span>size = <b>${st.size}</b></span>
            <span>次に入る位置 = (start + size) % capacity = <b>${full ? '（満杯）' : `(${st.start} + ${st.size}) % ${st.cap} = ${tail}`}</b></span></div>
        </div>
        <div class="mc-note">${st.log}</div>
        <div class="fig-bar"><span class="fig-now">実行順: ${Array.from({ length: st.size }, (_, i) => st.buf[(st.start + i) % st.cap]).join(' → ') || '（空）'}</span>
          <button class="btn icon" data-b="reset" title="最初に戻す">↺</button><button class="btn" data-b="deq"${st.size ? '' : ' disabled'}>先頭を取り出す</button>
          <button class="btn primary" data-b="enq"${full ? ' disabled' : ''}>追加</button></div>`
      el.querySelector('[data-b=reset]').onclick = () => { reset(); draw() }
      el.querySelector('[data-b=enq]').onclick = () => {
        const k = (st.start + st.size) % st.cap, v = label(st.n++)
        st.log = `${v}をindex (${st.start} + ${st.size}) % ${st.cap} = ${k} に入れた。`
        st.buf[k] = v; st.live.add(k); st.size++
        if (st.size === st.cap) st.log += ' これで満杯。次に追加するには容量を増やす必要がある。'
        draw()
      }
      el.querySelector('[data-b=deq]').onclick = () => {
        const k = st.start, v = st.buf[k]
        st.live.delete(k); st.start = (st.start + 1) % st.cap; st.size--
        st.log = `index ${k} の${v}を取り出し、startを${st.start}に進めた。配列の中の${v}は消していない。`
        draw()
      }
    }
    reset(); draw()
  }

  // ---------- チェックリスト ----------
  // <input type="checkbox" data-ck="名前"> の状態をブラウザに覚えておく
  for (const c of document.querySelectorAll('input[data-ck]')) {
    const key = 'ck:' + location.pathname + ':' + c.dataset.ck
    try { c.checked = localStorage.getItem(key) === '1' } catch {}
    c.onchange = () => { try { localStorage.setItem(key, c.checked ? '1' : '0') } catch {} }
  }
