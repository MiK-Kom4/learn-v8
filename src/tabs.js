  // ---------- タブ ----------
  // 節ごとの section.tabp を1枚ずつ表示する。左の目次と上のタブは同じ並びで、どちらも location.hash を書き換えるだけ
  const panels = [...document.querySelectorAll('main .tabp')]
  const tabsEl = document.querySelector('.doc-tabs'), list = document.querySelector('.toc-list'), bar = document.querySelector('.toc-progress')
  let visited = new Set()
  const VKEY = 'visited:' + location.pathname
  try { visited = new Set(JSON.parse(localStorage.getItem(VKEY) || localStorage.getItem('fc-visited') || '[]')) } catch {}
  const tabs = [], links = []
  panels.forEach((p, i) => {
    const { slug, tab, name } = p.dataset
    const b = document.createElement('button')
    b.className = 'tab'; b.type = 'button'; b.setAttribute('role', 'tab')
    b.innerHTML = `<b>${tab}</b>${esc(name)}`
    b.onclick = () => { location.hash = slug }
    tabsEl.append(b); tabs.push(b)
    const a = document.createElement('a')
    a.href = `#${slug}`
    a.innerHTML = `<span class="status-dot new"></span><span class="row-text"><span class="row-name">${tab}</span><span class="row-sub">${esc(name)}</span></span>`
    list.append(a); links.push(a)
    bar.append(document.createElement('i'))
    // 前後の節へのボタン
    const foot = document.createElement('div')
    foot.className = 'tab-foot bp-ui anno-ui'
    const pv = panels[i - 1], nx = panels[i + 1]
    // 章の最初と最後のタブには、前後の章へのリンクを出す（NAV はビルド時に埋め込まれる）
    foot.innerHTML = (pv ? `<a class="btn" href="#${pv.dataset.slug}">◀ ${pv.dataset.tab} ${esc(pv.dataset.name)}</a>` : NAV.prev ? `<a class="btn" href="${NAV.prev.href}">◀ ${esc(NAV.prev.label)}</a>` : '') + '<span></span>' +
      (nx ? '' : NAV.next ? `<a class="btn primary" href="${NAV.next.href}">${esc(NAV.next.label)} ▶</a>` : '') +
      (nx ? `<a class="btn primary" href="#${nx.dataset.slug}">${nx.dataset.tab} ${esc(nx.dataset.name)} ▶</a>` : '')
    p.append(foot)
  })
  const bars = [...bar.children], top = document.getElementById('tabs-top')
  let current = -1
  function activate(k, scroll) {
    if (k === current) return
    current = k
    visited.add(panels[k].dataset.slug)
    try { localStorage.setItem(VKEY, JSON.stringify([...visited])) } catch {}
    machines.forEach(m => m.stop())
    panels.forEach((p, i) => p.classList.toggle('is-active', i === k))
    tabs.forEach((b, i) => { b.classList.toggle('is-active', i === k); b.setAttribute('aria-selected', i === k) })
    links.forEach((a, i) => {
      const st = i === k ? 'progress' : visited.has(panels[i].dataset.slug) ? 'done' : 'new'
      a.firstElementChild.className = `status-dot ${st}`
      a.classList.toggle('is-current', i === k)
      bars[i].className = i === k ? 'is-current' : st === 'done' ? 'is-done' : ''
    })
    tabs[k].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    // タブを替えたら、その節の先頭が見える位置まで戻す
    if (scroll && top.getBoundingClientRect().top < 0) top.scrollIntoView()
    // annotate にピンの位置を計算し直させる
    dispatchEvent(new Event('resize'))
  }
  const fromHash = () => Math.max(0, panels.findIndex(p => p.dataset.slug === location.hash.slice(1)))
  addEventListener('hashchange', () => activate(fromHash(), true))
  activate(fromHash(), false)
