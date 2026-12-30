/* 避風港影音專區：內容在 data/li/media.json，用寫作台的「避風港專區」增減 */
(function () {
  const e = SR.esc, box = document.getElementById('zone'), K = [['song', '主題曲 MV', ''], ['anim', '動畫', 'zg'], ['pic', '圖片', 'zp']];
  const text = i => i.title || i.note ? `<figcaption>${i.title ? `<b>${e(i.title)}</b>` : ''}${i.note ? `<span>${e(i.note)}</span>` : ''}</figcaption>` : '';
  fetch('data/li/media.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.json(); }).then(async m => {
    const j = await SR.loadIndex('li').catch(() => ({ chapters: [] })), ok = m.items.filter(i => SR.gifts({ gift: [i] }).length);
    const one = i => {
      const c = i.after && j.chapters.find(x => x.id === i.after);
      if (i.after && !(c && SR.read.has('li', c.id))) return `<a class="zl" href="${c ? `haven_read.html?chap=${Number(c.id)}#chap-${Number(c.id)}` : 'haven.html#book-2'}"><b>未解鎖</b><span>${c ? `讀完〈${e(c.title)}〉就看得到` : '讀到特定章節就看得到'}</span></a>`;
      const v = SR.yt(i.src);
      return `<figure class="zi">${v ? `<iframe src="https://www.youtube-nocookie.com/embed/${v}?rel=0&playsinline=1" title="${e(i.title || '避風港影片')}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>` : `<a href="${e(i.src)}" target="_blank"><img src="${e(i.src)}" alt="${e(i.title || '避風港圖片')}" loading="lazy"></a>`}${text(i)}</figure>`;
    };
    box.innerHTML = K.map(([k, t, c]) => { const a = ok.filter(i => i.kind === k); return `<section class="zs"><h2>${t}</h2>${a.length ? `<div class="${c}">${a.map(one).join('')}</div>` : '<p class="soon">製作中</p>'}</section>`; }).join('');
  }).catch(() => { box.innerHTML = '<section class="zs"><p>內容暫時讀不到，請重新整理頁面。</p></section>'; });
})();
