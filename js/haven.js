/* 黎一然的小說：一本書＝data/li 裡的一卷，章節由寫作台新增 */
(function () {
  const e = SR.esc, box = document.getElementById('books'), col = (t, k) => `<ol class="${k}">${[...t].map(c => `<li>${e(c)}</li>`).join('')}</ol>`;
  const href = c => `haven_read.html?chap=${Number(c.id)}#chap-${Number(c.id)}`;
  const shots = cs => { const a = cs.filter(c => c.status === 'published').flatMap(c => SR.gifts(c).map(g => [c, g])); if (!a.length) return '';
    return `<div class="shots"><h3>讀到才看得到</h3><div>${a.map(([c, g]) => SR.read.has('li', c.id) ? SR.gift(g) : `<a class="shut" href="${href(c)}"><b>${SR.yt(g.src) ? '影片' : '畫面'}未解鎖</b><span>讀完〈${e(c.title)}〉</span></a>`).join('')}</div></div>`; };
  SR.loadIndex('li').then(j => {
    const last = parseInt(SR.store.get('soulReaderLastChapLi'), 10);
    box.innerHTML = j.volumes.map((v, n) => {
      const cs = j.chapters.filter(c => c.vol === v.id), H = n ? 'h2' : 'h1', len = Math.max(5, [...v.title].length + 1), pad = t => ([...t].join('') + '　'.repeat(len)).slice(0, len), r = cs.find(c => c.id === last);
      return `<section class="bk" id="book-${Number(v.id)}"><div class="ms" aria-hidden="true">${col(pad(v.title), 't')}${col(('　'.repeat(len) + '黎一然').slice(-len), 'a')}${col('　'.repeat(len), '')}</div>
        <div><${H}${n ? ' class="n"' : ''}>${e(v.title)}</${H}><p class="by">黎一然　著</p>${v.desc ? `<p class="ds">${e(v.desc)}</p>` : ''}
        ${cs.length ? `<h3>目錄</h3><ol class="toc-l">${cs.map(c => `<li><a href="${href(c)}"><i>${SR.solo(c) ? '☾' : SR.pad(c.num)}</i><b>${e(c.title)}</b><em>${c.status === 'published' ? (SR.read.has('li', c.id) ? '已讀完' : '') : '預告'}</em></a></li>`).join('')}</ol><a class="go" href="${href(r || cs[0])}">${r ? '接著讀' : '開始讀'}</a>` : '<p class="none">還在寫。別催。</p>'}</div>${shots(cs)}</section>`;
    }).join('');
    fetch('data/li/media.json', { cache: 'no-cache' }).then(r => r.json()).then(m => { const b = document.querySelector('#book-2 .go'); if (b && m.items.length) b.insertAdjacentHTML('afterend', '<a class="go zone" href="haven_zone.html">主題曲・動畫・圖片</a>'); }).catch(() => {});
    const h = location.hash && document.getElementById(location.hash.slice(1)); if (h) h.scrollIntoView();
  }).catch(() => { box.innerHTML = '<p>書稿暫時讀不到，請重新整理頁面。</p>'; });
})();
