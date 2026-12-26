/* 英文線章節清單：data/en/index.json */
(function () {
  const $ = id => document.getElementById(id), box = $('sectors-container');
  let list = [], cur = 0;
  const tag = c => c.status === 'published' ? 'ACCESSIBLE' : c.tag || 'LOCKED';
  function show(i) {
    cur = i; const c = list[i];
    [...box.children].forEach((e, k) => e.classList.toggle('active', k === i));
    $('term-hex').textContent = 'ADDR: ' + (c.hex || '----');
    $('term-status').textContent = `[ STATUS: ${tag(c)} ]`;
    $('term-idx').textContent = 'CH_' + SR.pad(c.num);
    $('term-title').textContent = c.title;
    $('term-desc').innerHTML = String(c.desc || '').split('\n').map(l =>
      l.startsWith('//') ? `<span class="comment">${SR.esc(l)}</span>` :
      l.startsWith('return ') ? `<span class="keyword">return</span> ${SR.esc(l.slice(7))}` : SR.esc(l)).join('<br>');
    $('term-link').href = 'novel_en.html?chap=' + c.id + '#chap-' + c.id;
  }
  SR.loadIndex('en').then(j => {
    list = j.chapters;
    list.forEach((c, i) => {
      const d = document.createElement('button');
      d.type = 'button'; d.className = 'sector-card';
      d.innerHTML = '<span class="sector-left"><span class="sector-hex"></span><span class="sector-name"></span></span><span class="sector-status"></span>';
      d.querySelector('.sector-hex').textContent = c.hex || '';
      d.querySelector('.sector-name').textContent = `CH_${SR.pad(c.num)} // ${c.title}`;
      d.querySelector('.sector-status').textContent = `[ ${tag(c)} ]`;
      d.onclick = () => show(i);
      box.appendChild(d);
    });
    if (list.length) show(0);
  }).catch(() => { $('term-title').textContent = 'CONNECTION LOST'; });
})();
