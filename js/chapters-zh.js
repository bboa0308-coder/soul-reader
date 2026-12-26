/* 星宿羅盤：章節來自 data/zh/index.json，每圈最多 12 章，超過自動換圈 */
(function () {
  const $ = id => document.getElementById(id);
  const PER = 12;
  let book, rings = [], ring = 0, list = [], cur = 0, rot = 0, step = 40;

  function makeRings() {
    rings = [];
    book.volumes.forEach(v => {
      const cs = book.chapters.filter(c => c.vol === v.id);
      const n = Math.ceil(cs.length / PER);
      for (let i = 0; i < n; i++) rings.push({ label: SR.volName(v) + (n > 1 ? '（' + SR.cnNum(i + 1) + '）' : ''), list: cs.slice(i * PER, i * PER + PER) });
    });
  }
  function build() {
    const wheel = $('orbiting-wheel'), box = $('astrolabe-container');
    const radius = Math.min(box.offsetWidth, box.offsetHeight) * 0.38;
    wheel.innerHTML = '';
    list.forEach((c, i) => {
      const deg = i * step, rad = deg * Math.PI / 180;
      const n = document.createElement('button');
      n.type = 'button'; n.className = 'astronode';
      n.style.transform = `translate(${radius * Math.cos(rad)}px, ${radius * Math.sin(rad)}px)`;
      n.innerHTML = '<span class="node-pin"></span><span class="node-content"><span class="node-idx"></span><span class="node-name"></span></span>';
      n.querySelector('.node-idx').textContent = SR.pad(c.num);
      n.querySelector('.node-name').textContent = c.title;
      n.addEventListener('click', () => select(i));
      wheel.appendChild(n);
    });
  }
  function select(i) {
    cur = (i + list.length) % list.length;
    let d = (180 - cur * step - rot) % 360;
    if (d > 180) d -= 360; if (d < -180) d += 360;
    rot += d;
    $('orbiting-wheel').style.transform = `rotate(${rot}deg)`;
    document.querySelectorAll('.astronode').forEach((n, k) => {
      n.classList.toggle('current', k === cur);
      n.style.rotate = '0deg';
      n.style.setProperty('--back', -rot + 'deg');
    });
    const c = list[cur], open = c.status === 'published';
    $('spot-num').textContent = SR.pad(c.num);
    $('spot-hexagram').textContent = c.hex || '';
    $('spot-title').textContent = c.title;
    $('spot-excerpt').textContent = c.desc || '';
    $('spot-link').href = 'novel.html?chap=' + c.id + '#chap-' + c.id;
    $('spot-link').firstElementChild.textContent = open ? '入卷閱讀' : '窺見片段';
    $('spot-seal').textContent = open ? '入道' : '未開卷';
    const s = $('chapter-spotlight');
    s.style.animation = 'none'; s.offsetHeight; s.style.animation = 'fadeIn .45s ease-out';
  }
  function go(r, i) {
    ring = r; list = rings[r].list; step = 360 / list.length;
    $('vol-pill').textContent = rings[r].label;
    $('vol-prev').disabled = r === 0;
    $('vol-next').disabled = r === rings.length - 1;
    build(); select(i || 0);
  }
  function openToc(on) { $('toc').hidden = !on; if (on) $('toc-close').focus(); }
  function buildToc() {
    $('toc-list').innerHTML = book.volumes.map(v => {
      const cs = book.chapters.filter(c => c.vol === v.id);
      return cs.length ? '<h3>' + SR.esc(SR.volName(v)) + '</h3><ol>' + cs.map(c =>
        `<li><a href="novel.html?chap=${Number(c.id)}#chap-${Number(c.id)}"><i>${SR.pad(c.num)}</i><b>${SR.esc(c.title)}</b><em>${c.status === 'published' ? '' : '未開卷'}</em></a></li>`).join('') + '</ol>' : '';
    }).join('');
  }

  SR.loadIndex('zh').then(j => {
    book = j; makeRings(); buildToc();
    if (!rings.length) { $('spot-title').textContent = '尚無章節'; return; }
    const last = Number(SR.store.get('soulReaderLastChapZh')), c = book.chapters.find(x => x.id === last);
    if (c) { const a = $('resume'); a.hidden = false; a.href = 'novel.html?chap=' + c.id + '#chap-' + c.id; a.textContent = '續讀：' + c.title; }
    if (rings.length < 2) $('vol-prev').hidden = $('vol-next').hidden = true;
    go(0, 0);
    $('vol-prev').onclick = () => go(ring - 1);
    $('vol-next').onclick = () => go(ring + 1);
    $('compass-center').onclick = () => select(cur + 1);
    let busy = false;
    window.addEventListener('wheel', e => {
      if (busy || !$('toc').hidden || Math.abs(e.deltaY) < 4) return;
      busy = true; setTimeout(() => { busy = false; }, 240);
      select(cur + (e.deltaY > 0 ? 1 : -1));
    }, { passive: true });
    window.addEventListener('resize', () => { build(); select(cur); });
  }).catch(() => {
    $('spot-title').textContent = '卷軸暫時無法展開';
    $('spot-excerpt').textContent = '章節資料讀取失敗，請重新整理。若您是在電腦上直接點兩下開啟檔案，請改用網址瀏覽。';
  });
  $('toc-open').onclick = () => openToc(true);
  $('toc-close').onclick = () => openToc(false);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') openToc(false);
    if (!list.length || !$('toc').hidden) return;
    if (e.key === 'ArrowRight') select(cur + 1);
    if (e.key === 'ArrowLeft') select(cur - 1);
  });
})();
