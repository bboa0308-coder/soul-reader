/* 人物圖鑑 */
(function () {
  const C = window.SR_CHARS, by = Object.fromEntries(C.map(c => [c.id, c])), e = SR.esc, box = document.getElementById('cast');
  const link = g => { const out = g[1].startsWith('https'); return `<a href="${e(g[1])}"${out ? ' target="_blank" rel="noopener"' : ''}>${e(g[0])}${out ? ' ↗' : ' →'}</a>`; };
  const groups = [...new Set(C.map(c => c.group))];
  box.innerHTML = groups.map(g => `<section class="era"><h2>${e(g)}</h2>` + C.filter(c => c.group === g).map(c => `
    <article class="person${c.pics ? ' has-duo' : ''}" id="${c.id}">
      ${c.pics ? `<div class="duo">${c.pics.map(p => `<a href="${e(p[0])}" target="_blank" aria-label="看大圖：${e(p[1])}"><img src="${e(p[0])}" alt="${e(p[1])}" width="941" height="1672" loading="lazy"></a>`).join('')}</div>` : `<div class="face${c.img ? '' : ' glyph'}${c.img && c.img.startsWith('assets/') ? ' cut' : ''}">${c.img ? `<img src="${e(c.img)}" alt="${e(c.name)}" loading="lazy">` : `<span aria-hidden="true">${e(c.seal)}</span>`}</div>`}
      <div><h3>${e(c.name)}</h3><p class="role">${e(c.role)}</p><p>${e(c.text)}</p>
        <p class="rel">${c.rel.map(r => `<a href="#${r[0]}"><small>${e(r[1])}</small>${e(by[r[0]].name)}</a>`).join('')}</p>
        ${c.go.length ? `<p class="go">${c.go.map(link).join('')}</p>` : ''}
        <p class="seen" data-seen="${c.id}" hidden></p>
        ${c.lock ? `<p class="lock" data-lock="${c.id}"><b>未解封</b>${e(c.lock)}</p>` : ''}</div>
    </article>`).join('') + '</section>').join('');
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  /* 伏筆：由各章的 reveal 決定，讀完該章才顯示 */
  Promise.all(['zh', 'en'].map(l => SR.loadIndex(l).then(j => j.chapters.map(c => ({ ...c, l }))).catch(() => []))).then(a => {
    const all = a.flat(), locks = [...document.querySelectorAll('[data-lock]')]; let open = 0;
    locks.forEach(p => {
      const id = p.dataset.lock, lock = by[id].lock, hits = all.filter(c => c.status === 'published' && c.reveal && c.reveal[id]);
      if (!hits.length) { p.innerHTML = `<b>未解封</b>${e(lock)}<small>答案尚在未開啟的章節裡</small>`; return; }
      const done = hits.filter(c => SR.read.has(c.l, c.id)), href = c => `${c.l === 'zh' ? 'novel.html' : 'novel_en.html'}?chap=${Number(c.id)}#chap-${Number(c.id)}`, next = hits.find(c => !done.includes(c));
      if (done.length) { open++; p.classList.add('is-open'); }
      p.innerHTML = `<b>${done.length ? '已解封' : '未解封'}</b>${e(lock)}` + done.map(c => `<span>${e(c.reveal[id])}</span>`).join('') + (next ? `<small>讀完<a href="${href(next)}">〈${e(next.title)}〉</a>即可${done.length ? '再解開一層' : '解封'}</small>` : '');
    });
    const n = document.getElementById('seal-count'); n.textContent = `伏筆解封　${open} / ${locks.length}`; n.hidden = false;
    const r = document.getElementById('reseal'); r.hidden = !open; r.onclick = () => { SR.read.clear(); location.reload(); };
  });
  SR.loadIndex('zh').then(j => document.querySelectorAll('[data-seen]').forEach(p => {
    const cs = j.chapters.filter(c => (c.cast || []).includes(p.dataset.seen)); if (!cs.length) return;
    p.innerHTML = '登場章節　' + cs.map(c => `<a href="novel.html?chap=${Number(c.id)}#chap-${Number(c.id)}">${e(c.title)}</a>`).join('、'); p.hidden = false;
  })).catch(() => {});
})();
