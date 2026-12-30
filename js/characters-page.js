/* 人物圖鑑 */
(function () {
  const C = window.SR_CHARS, by = Object.fromEntries(C.map(c => [c.id, c])), L = Object.fromEntries(SR_LOCKS.map(x => [x.id, x])), e = SR.esc, box = document.getElementById('cast');
  const link = g => { const out = g[1].startsWith('https'); return `<a href="${e(g[1])}"${out ? ' target="_blank" rel="noopener"' : ''}>${e(g[0])}${out ? ' ↗' : ' →'}</a>`; };
  const groups = [...new Set(C.map(c => c.group))];
  box.innerHTML = groups.map(g => `<section class="era"><h2>${e(g)}</h2>` + C.filter(c => c.group === g).map(c => `
    <article class="person" id="${c.id}">
      <div class="face${c.img ? '' : ' glyph'}${c.img && c.img.startsWith('assets/') ? ' cut' : ''}${c.tall ? ' tall' : ''}">${c.img ? `<img src="${e(c.img)}" alt="${e(c.name)}" loading="lazy">` : `<span aria-hidden="true">${e(c.seal)}</span>`}</div>
      <div><h3>${e(c.name)}</h3><p class="role">${e(c.role)}</p>${c.quote ? `<blockquote class="say">${('「' + c.quote + '」').split(/(?<=，)/).map(t => `<span>${e(t)}</span>`).join('')}</blockquote>` : ''}<p>${e(c.text)}</p>
        <p class="rel">${c.rel.map(r => `<a href="#${r[0]}"><small>${e(r[1])}</small>${e(by[r[0]].name)}</a>`).join('')}</p>
        ${c.go.length ? `<p class="go">${c.go.map(link).join('')}</p>` : ''}
        <p class="seen" data-seen="${c.id}" hidden></p>
        ${SR_LOCKS.filter(x => [].concat(x.who).includes(c.id)).map(x => `<p class="lock" data-lock="${x.id}"><b>未解封</b>${e(x.lock)}</p>`).join('')}</div>
    </article>`).join('') + '</section>').join('');
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  /* 解鎖的立繪：圖片真的讀得到才換掉原本的圖 */
  function portraits(id, forms) {
    const card = document.getElementById(id), box = document.createElement('div'); box.className = 'forms';
    if (by[id].keep) forms = [{ img: by[id].img, alt: by[id].name }, ...forms]; /* 本人的圖留著，和解鎖的並排 */
    Promise.all(forms.map(f => new Promise(ok => { const m = new Image(); m.onload = () => ok([f, m]); m.onerror = () => ok(null); m.alt = f.alt; m.src = f.img; }))).then(a => {
      a = a.filter(Boolean); if (a.length < (by[id].keep ? 2 : 1)) return;
      a.forEach(([f, m]) => { const l = document.createElement('a'); l.href = f.img; l.target = '_blank'; l.setAttribute('aria-label', '看大圖：' + f.alt); l.append(m); box.append(l); });
      if (a.length > 1) card.classList.add('has-duo'); else box.classList.add('one');
      card.querySelector('.face').replaceWith(box);
    });
  }
  /* 伏筆：由各章的 reveal 決定，讀完該章才顯示 */
  Promise.all(['zh', 'en', 'li'].map(l => SR.loadIndex(l).then(j => j.chapters.map(c => ({ ...c, l }))).catch(() => []))).then(a => {
    const all = a.flat(), locks = [...document.querySelectorAll('[data-lock]')]; const open = new Set(); const faces = {};
    locks.forEach(p => {
      const id = p.dataset.lock, lock = L[id].lock, hits = all.filter(c => c.status === 'published' && c.reveal && c.reveal[id]);
      if (!hits.length) { p.innerHTML = `<b>未解封</b>${e(lock)}<small>答案尚在未開啟的章節裡</small>`; return; }
      const done = hits.filter(c => SR.read.has(c.l, c.id)), href = c => `${{ zh: 'novel.html', en: 'novel_en.html', li: 'haven_read.html' }[c.l]}?chap=${Number(c.id)}#chap-${Number(c.id)}`, next = hits.find(c => !done.includes(c));
      if (done.length) { open.add(id); p.classList.add('is-open'); const w = p.closest('.person').id; if (L[id].form) (faces[w] = faces[w] || []).push(L[id].form); }
      p.innerHTML = `<b>${done.length ? '已解封' : '未解封'}</b>${e(lock)}` + done.map(c => `<span>${e(c.reveal[id])}</span>`).join('') + (next ? `<small>讀完<a href="${href(next)}">〈${e(next.title)}〉</a>即可${done.length ? '再解開一層' : '解封'}</small>` : '');
    });
    Object.keys(faces).forEach(k => portraits(k, faces[k]));
    const n = document.getElementById('seal-count'); n.textContent = `伏筆解封　${open.size} / ${SR_LOCKS.length}`; n.hidden = false;
    const r = document.getElementById('reseal'); r.hidden = !open.size; r.onclick = () => { SR.read.clear(); location.reload(); };
  });
  Promise.all([['zh', 'novel.html'], ['li', 'haven_read.html']].map(([l, p]) => SR.loadIndex(l).then(j => j.chapters.map(c => ({ ...c, p }))).catch(() => []))).then(a => document.querySelectorAll('[data-seen]').forEach(p => {
    const cs = a.flat().filter(c => (c.cast || []).includes(p.dataset.seen)); if (!cs.length) return;
    p.innerHTML = '登場章節　' + cs.map(c => `<a href="${c.p}?chap=${Number(c.id)}#chap-${Number(c.id)}">${e(c.title)}</a>`).join('、'); p.hidden = false;
  })).catch(() => {});
})();
