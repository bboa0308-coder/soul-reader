/* 讀靈師｜章節資料共用模組
   章節全部放在 data/zh/ 與 data/en/，用 admin.html（讀靈寫作台）新增即可，不用改程式。 */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const D = '零一二三四五六七八九';
  function cnNum(n) {
    if (n < 10) return D[n];
    if (n < 20) return '十' + (n % 10 ? D[n % 10] : '');
    if (n < 100) return D[Math.floor(n / 10)] + '十' + (n % 10 ? D[n % 10] : '');
    return String(n);
  }
  const pad = n => String(n).padStart(2, '0');
  const file = id => String(id).padStart(3, '0') + '.txt';
  const sort = l => l.slice().sort((a, b) => a.vol - b.vol || a.num - b.num || a.id - b.id);

  async function loadIndex(lang) {
    const r = await fetch('data/' + lang + '/index.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error('index ' + r.status);
    const j = await r.json();
    j.volumes.sort((a, b) => a.id - b.id);
    j.chapters = sort(j.chapters);
    return j;
  }
  async function loadText(lang, ch) {
    const r = await fetch('data/' + lang + '/' + file(ch.id) + '?v=' + encodeURIComponent(ch.updated || ''));
    if (!r.ok) throw new Error('text ' + r.status);
    return r.text();
  }
  /* 換行＝新段落；--- 分隔線；## 小標；> 引文；**粗體** */
  function render(text) {
    const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    return String(text).replace(/\r/g, '').trim().split(/\n+/).map(l => l.trim()).filter(Boolean).map(l => {
      if (/^(-{3,}|\*{3,}|＊{3,})$/.test(l)) return '<hr>';
      if (l.startsWith('## ')) return '<h2 class="nv-sub">' + inline(l.slice(3)) + '</h2>';
      if (/^> ?/.test(l)) return '<blockquote class="nv-quote">' + inline(l.replace(/^> ?/, '')) + '</blockquote>';
      return '<p>' + inline(l) + '</p>';
    }).join('');
  }
  const solo = c => c.hex === '單篇' || /^(序章|楔子|尾聲|番外|後記)/.test(c.title); /* 不算章號的篇章 */
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 無痕模式 */ } }
  };
  /* 讀完的章節（只存在讀者自己的瀏覽器） */
  const read = {
    key: l => 'soulReaderRead_' + l,
    list(l) { try { const a = JSON.parse(store.get(this.key(l))); return Array.isArray(a) ? a : []; } catch (e) { return []; } },
    has(l, id) { return this.list(l).includes(id); },
    add(l, id) { const a = this.list(l); if (a.includes(id)) return false; a.push(id); store.set(this.key(l), JSON.stringify(a)); return true; },
    clear() { store.set(this.key('zh'), '[]'); store.set(this.key('en'), '[]'); store.set(this.key('li'), '[]'); }
  };
  const volName = v => v ? '第' + cnNum(v.id) + '卷 · ' + v.title : '';
  /* 讀完解鎖的圖片或影片：{ src: 'images/….jpg' 或 YouTube 網址, cap } */
  const yt = u => (String(u || '').match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/) || [])[1];
  const pic = u => /^images\/[\w./-]+\.(jpe?g|png|webp)$/i.test(u || '') && !u.includes('..');
  const gifts = c => (c.gift || []).filter(g => yt(g.src) || pic(g.src));
  function gift(g) {
    const v = yt(g.src), cap = g.cap ? '<figcaption>' + esc(g.cap) + '</figcaption>' : '';
    return '<figure class="gift">' + (v ? '<iframe src="https://www.youtube-nocookie.com/embed/' + v + '?rel=0&playsinline=1" title="' + esc(g.cap || '解鎖的影片') + '" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>' : '<a href="' + esc(g.src) + '" target="_blank"><img src="' + esc(g.src) + '" alt="' + esc(g.cap || '解鎖的圖片') + '"></a>') + cap + '</figure>';
  }
  window.SR = { solo, yt, gifts, gift, esc, cnNum, pad, file, sort, loadIndex, loadText, render, store, read, volName };
})();
