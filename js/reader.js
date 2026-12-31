/* 閱讀頁（中英共用）：<body data-lang="zh|en"> */
(function () {
  const lang = document.body.dataset.lang, zh = lang !== 'en', li = lang === 'li', $ = id => document.getElementById(id);
  const page = li ? 'haven_read.html' : zh ? 'novel.html' : 'novel_en.html', LAST = 'soulReaderLastChap' + (li ? 'Li' : zh ? 'Zh' : 'En'), sel = $('chapter-select');
  let book, token = 0;

  const label = c => zh && SR.solo(c) ? c.title : zh ? `第 ${SR.pad(c.num)} 章｜${c.title}` : `CH_${SR.pad(c.num)} // ${c.title}`;
  const want = () => book.chapters.find(c => c.id === parseInt(new URLSearchParams(location.search).get('chap') || (location.hash.match(/^#chap-(\d+)/) || [])[1], 10)) || book.chapters[0];

  function meta(c) {
    if (!zh) return `SECTOR_${SR.pad(c.num)} // ADDR: ${c.hex || '----'} // STATUS: ${c.status === 'published' ? 'ACCESSIBLE' : c.tag || 'LOCKED'}`;
    if (li) return '《' + (book.volumes.find(v => v.id === c.vol) || {}).title + '》' + (SR.solo(c) ? '' : ' ｜ ' + SR.pad(c.num));
    const h = (c.hex || '').split(' · ')[0];
    return [SR.volName(book.volumes.find(v => v.id === c.vol)), (h ? h + ' · ' : '') + SR.pad(c.num)].filter(Boolean).join(' ｜ ');
  }
  function btn(el, c, text, none) {
    el.textContent = c ? text(c) : none;
    if (c) el.href = page + '?chap=' + c.id + '#chap-' + c.id; else el.removeAttribute('href');
    el.classList.toggle('disabled', !c);
  }
  async function show(c, scroll) {
    const t = ++token, cs = li ? book.chapters.filter(x => x.vol === c.vol) : book.chapters, i = cs.indexOf(c), box = $('novel-content');
    document.title = zh ? `${c.title}｜讀靈師 SOUL READER` : `${c.title} // SOUL READER`;
    $('chap-meta').textContent = meta(c);
    $('chap-title').textContent = c.title;
    sel.value = c.id;
    btn($('prev-btn'), cs[i - 1], x => zh ? '← 上一章：' + x.title : '< PREV: CH_' + SR.pad(x.num), zh ? li ? '這是第一篇' : '已是第一章' : 'START_OF_ARCHIVE');
    const vs = book.volumes, more = li && !cs[i + 1] && book.chapters.find(x => x.vol === (vs[vs.findIndex(v => v.id === c.vol) + 1] || {}).id);
    if (more) btn($('next-btn'), more, x => '下一本：《' + vs.find(v => v.id === x.vol).title + '》 →');
    else btn($('next-btn'), cs[i + 1], x => zh ? '下一章：' + x.title + ' →' : 'NEXT: CH_' + SR.pad(x.num) + ' >', zh ? (li && /^尾聲/.test(c.title) ? '全文完' : '待續 · 敬請期待') : 'END_OF_BUFFER');
    box.innerHTML = zh ? '<p>卷軸展開中……</p>' : '<p>Decoding...</p>';
    let html;
    try { html = SR.render(await SR.loadText(lang, c)); }
    catch (e) { html = zh ? '<p>內文讀取失敗，請重新整理再試一次。</p>' : '<p>Read failure. Please reload.</p>'; }
    if (t !== token) return;
    if (c.status !== 'published') html += zh
      ? '<div class="nv-sealed"><b>此卷尚未開啟</b><span>以上為預告片段，全文敬請期待。</span></div>'
      : '<div class="nv-sealed"><b>SECTOR SEALED</b><span>Preview only. The full record has not been decoded yet.</span></div>';
    box.innerHTML = html; after(c); extras(c); rift(c); finish(c);
    SR.store.set(LAST, c.id);
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
    progress();
  }
  /* 時空裂隙：任一邊在寫作台設定對應章節，兩邊都會出現 */
  const other = zh ? 'en' : 'zh'; let far = null;
  async function rift(c) {
    const box = $('rift'), t = token; box.hidden = true; box.classList.remove('open'); if (li) return;
    far = far || SR.loadIndex(other).catch(() => null); const j = await far; if (!j || t !== token) return;
    const x = j.chapters.find(k => k.id === c.rift) || j.chapters.find(k => k.rift === c.id); if (!x) return;
    const name = zh ? 'CH_' + SR.pad(x.num) + ' // ' + x.title : '第 ' + SR.pad(x.num) + ' 章｜' + x.title;
    box.innerHTML = `<div class="rift-in"><h2>${zh ? '時空裂隙' : 'A rift has opened'}</h2><p>${zh ? '同一刻，另一個時空也翻開了這一頁。' : 'On the other side, the same moment is being read.'}</p><strong>${SR.esc(name)}</strong><a href="${zh ? 'novel_en.html' : 'novel.html'}?chap=${Number(x.id)}#chap-${Number(x.id)}">${zh ? '穿過裂隙，前往 JCT 數碼世界' : 'Cross into 黎一然讀靈世界'} →</a></div>`;
    box.hidden = false;
  }
  /* 讀到章末：開啟裂隙；正式開卷的章節才算讀完並解封伏筆 */
  function finish(c) {
    const box = $('unsealed'); box.hidden = true;
    const io = new IntersectionObserver(es => {
      if (now !== c.id) return io.disconnect();
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect(); $('rift').classList.add('open');
      if (c.status !== 'published') return;
      const fresh = SR.read.add(lang, c.id), r = Object.entries(c.reveal || {}).filter(([k]) => (window.SR_LOCKS || []).some(x => x.id === k));
      const gs = SR.gifts(c); if (!r.length && !gs.length) return;
      box.innerHTML = '';
      if (r.length) box.innerHTML = `<h2>${zh ? (fresh ? '伏筆解封' : '本章解封的伏筆') : 'Unsealed'}</h2>` + r.map(([k, v]) => { const x = SR_LOCKS.find(y => y.id === k); return `<p><b>${SR.esc(x.name)}｜${SR.esc(x.lock)}</b>${SR.esc(v)}</p>${x.form ? `<img src="${SR.esc(x.form.img)}" alt="${SR.esc(x.form.alt)}" style="display:block;width:min(100%,320px);height:auto;margin:18px auto" onerror="this.remove()">` : ''}`; }).join('') + `<a href="characters.html">${zh ? '到人物圖鑑查看' : 'Open the character archive'} →</a>`;
      if (gs.length) box.innerHTML += `<h2>${zh ? (gs.every(g => SR.yt(g.src)) ? '解鎖影片' : '解鎖畫面') : 'Unlocked'}</h2>` + gs.map(SR.gift).join('');
      box.hidden = false;
    }, { rootMargin: '0px 0px -12% 0px' });
    requestAnimationFrame(() => requestAnimationFrame(() => io.observe($('end-mark'))));
  }
  /* 閱讀時間與上次位置 */
  let now = null, tick;
  const POS = 'soulReaderPos_' + lang;
  function saved() { try { return JSON.parse(SR.store.get(POS)) || {}; } catch (e) { return {}; } }
  function ratio() { const r = $('novel-content').getBoundingClientRect(); return (innerHeight * .4 - r.top) / r.height; }
  function extras(c) {
    now = null; $('resume-pos').hidden = true;
    const w = c.words || 0, han = /[\u3400-\u9fff]/.test($('novel-content').textContent), m = Math.max(1, Math.round(w / (zh || han ? 400 : 220)));
    $('read-time').textContent = zh ? `${w.toLocaleString()} 字・約 ${m} 分鐘` : `${w.toLocaleString()} words // ${m} min`;
    const p = saved()[c.id];
    if (p > .12 && p < .94) {
      const b = $('resume-pos'); b.hidden = false; b.textContent = zh ? `回到上次讀到的地方（${Math.round(p * 100)}%）` : `Resume at ${Math.round(p * 100)}%`;
      b.onclick = () => { const r = $('novel-content').getBoundingClientRect(); window.scrollTo({ top: scrollY + r.top + r.height * p - innerHeight * .4, behavior: 'smooth' }); b.hidden = true; };
    }
    requestAnimationFrame(() => { now = c.id; });
  }
  addEventListener('scroll', () => {
    clearTimeout(tick);
    tick = setTimeout(() => { if (now == null || scrollY < 80) return; const a = saved(); a[now] = Math.min(1, Math.max(0, Math.round(ratio() * 1000) / 1000)); SR.store.set(POS, JSON.stringify(a)); }, 300);
  }, { passive: true });
  /* 夜讀／紙本 */
  const tb = $('theme-btn');
  const theme = v => { document.body.classList.toggle('paper', v === 'paper'); tb.textContent = zh ? (v === 'paper' ? '夜讀' : '紙本') : (v === 'paper' ? 'DARK' : 'PAPER'); tb.setAttribute('aria-pressed', v === 'paper'); };
  theme(SR.store.get('soulReaderTheme') || 'night');
  tb.onclick = () => { const v = document.body.classList.contains('paper') ? 'night' : 'paper'; SR.store.set('soulReaderTheme', v); theme(v); };

  /* 章末引導：依寫作台勾選的登場人物，帶到人物與據點 */
  function after(c) {
    const box = $('after'); if (!box || !window.SR_CHARS) return;
    const cs = SR_CHARS.filter(x => (c.cast || []).includes(x.id)), e = SR.esc;
    box.innerHTML = cs.length ? '<h2>本章人物</h2><div class="af-row">' + cs.map(x => `<div class="af"><i aria-hidden="true">${e(x.seal)}</i><div><a class="af-n" href="characters.html#${x.id}">${e(x.name)}</a><small>${e(x.role)}</small>${x.go.map(g => { const o = g[1].startsWith('https'); return `<a href="${e(g[1])}"${o ? ' target="_blank" rel="noopener"' : ''}>${e(g[0])}${o ? ' ↗' : ' →'}</a>`; }).join('')}</div></div>`).join('') + '</div>'
      : '<h2>故事之外</h2><div class="af-row"><div class="af"><div><a class="af-n" href="characters.html">人物圖鑑</a><small>他們是誰，彼此有何牽連</small></div></div><div class="af"><div><a class="af-n" href="worldview.html">世界觀</a><small>從「無」與「有」說起</small></div></div></div>';
  }
  function progress() {
    const bar = $('progress-bar'); if (!bar) return;
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
  }

  SR.loadIndex(lang).then(j => {
    book = j;
    j.volumes.forEach(v => {
      const cs = j.chapters.filter(c => c.vol === v.id); if (!cs.length) return;
      const g = document.createElement('optgroup');
      g.label = li ? '《' + v.title + '》' : zh ? SR.volName(v) : 'VOLUME ' + SR.pad(v.id) + ' // ' + v.title;
      cs.forEach(c => { const o = new Option(label(c), c.id); g.appendChild(o); });
      sel.appendChild(g);
    });
    if (li && !book.chapters.length) return location.replace('haven.html');
    if (!j.chapters.length) { $('novel-content').textContent = zh ? '尚無章節' : 'No records yet.'; return; }
    show(want());
  }).catch(() => { $('novel-content').textContent = zh ? '章節資料讀取失敗，請重新整理。' : 'Failed to load the archive. Please reload.'; });

  sel.addEventListener('change', () => {
    const c = book.chapters.find(x => x.id === Number(sel.value));
    try { history.pushState({}, '', page + '?chap=' + c.id + '#chap-' + c.id); } catch (e) { /* 預覽環境 */ }
    show(c, true);
  });
  addEventListener('popstate', () => { if (book) show(want()); });
  addEventListener('scroll', progress, { passive: true });

  const key = zh ? 'soulReaderFontSizeZh' : 'soulReaderFontSizeEn', fb = document.querySelectorAll('.font-btn');
  const size = s => {
    document.documentElement.style.setProperty('--reading-size', s);
    fb.forEach(b => b.classList.toggle('active', b.dataset.size === s));
    SR.store.set(key, s);
  };
  fb.forEach(b => b.addEventListener('click', () => size(b.dataset.size)));
  if (SR.store.get(key)) size(SR.store.get(key));
})();
