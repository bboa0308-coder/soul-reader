/* 人間近訊：自動帶入各 Blogger 站的最新文章（讀不到就保持隱藏）
   用法：<div data-feeds="站名|網址,站名|網址" data-max="3"></div> */
(function () {
  document.querySelectorAll('[data-feeds]').forEach((box, bi) => {
    const sites = box.dataset.feeds.split(',').map(s => s.split('|')), max = Number(box.dataset.max || 3), all = [];
    sites.forEach(([name, host], i) => {
      const cb = `srFeed_${bi}_${i}`;
      window[cb] = j => {
        (j.feed.entry || []).forEach(e => {
          const l = (e.link || []).find(x => x.rel === 'alternate');
          if (l && /^https?:\/\//.test(l.href)) all.push({ name, title: e.title.$t || '（無題）', href: l.href.replace(/^http:/, 'https:'), date: e.published.$t });
        });
        all.sort((a, b) => b.date.localeCompare(a.date));
        box.replaceChildren(...all.slice(0, Number(box.dataset.total || 6)).map(p => {
          const a = document.createElement('a'); a.className = 'feed-item'; a.href = p.href; a.target = '_blank'; a.rel = 'noopener noreferrer';
          [['small', p.name + '　' + p.date.slice(0, 10).replace(/-/g, '.')], ['b', p.title]].forEach(([t, v]) => { const n = document.createElement(t); n.textContent = v; a.appendChild(n); });
          return a;
        }));
        const wrap = box.closest('[data-feed-wrap]'); if (wrap && all.length) wrap.hidden = false;
      };
      const s = document.createElement('script');
      s.src = `https://${host}/feeds/posts/summary?alt=json-in-script&max-results=${max}&callback=${cb}`;
      s.async = true; document.head.appendChild(s);
    });
  });
})();
