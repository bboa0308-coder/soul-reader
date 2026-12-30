/* 寫作台：避風港專區。主題曲 MV、動畫、圖片，存成 data/li/media.json；圖片發布時一起上傳 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), K = 'srZone', A = window.SRA, P = 'data/li/media.json', chap = document.querySelector('.grid:not([id])');
  const KIND = { song: '主題曲 MV', anim: '動畫', pic: '圖片' };
  let base = null, data = null, chs = [];
  const say = (t, c) => { $('z-msg').textContent = t; $('z-msg').style.color = c === 'bad' ? 'var(--bad)' : c === 'ok' ? 'var(--ok)' : ''; };
  const pure = d => ({ rev: d.rev, items: d.items.map(({ data: _, ...i }) => i) }), copy = o => JSON.parse(JSON.stringify(o));
  const dirty = () => JSON.stringify(pure(data).items) !== JSON.stringify(base.items);
  function keep() {
    const d = dirty(); $('z-pub').disabled = $('z-undo').disabled = !d;
    try { d ? localStorage.setItem(K, JSON.stringify(data)) : localStorage.removeItem(K); $('z-saved').textContent = d ? '草稿已存在這台裝置' : ''; }
    catch (e) { $('z-saved').textContent = '圖片太多，草稿存不下了。請先發布這一批，再放下一批。'; }
  }
  function inp(label, tag, val, set, span, ph) {
    const l = document.createElement('label'), i = document.createElement(tag); l.textContent = label; l.style.gridColumn = 'span ' + span; if (ph) i.placeholder = ph;
    if (tag === 'select') i.append(new Option('不鎖，誰都看得到', ''), ...chs.map(c => new Option('讀完〈' + c.title + '〉', c.id)));
    i.value = val || ''; i.addEventListener(tag === 'select' ? 'change' : 'input', () => { set(i.value.trim()); keep(); }); l.append(i); return l;
  }
  function draw(focus) {
    $('z-items').replaceChildren(...Object.keys(KIND).flatMap(k => {
      const h = document.createElement('h3'), a = data.items.filter(i => i.kind === k); h.textContent = KIND[k]; h.style.cssText = 'margin:26px 0 0;font-weight:500;color:var(--gold)';
      const none = document.createElement('p'); none.className = 'note'; none.textContent = '還沒有內容，網站上會顯示「製作中」。';
      return [h, ...(a.length ? a.map((it, n) => {
        const w = document.createElement('div'), f = document.createElement('div'), bar = document.createElement('div'), sp = document.createElement('span'); w.className = 'gi'; f.className = 'f'; bar.className = 'bar'; sp.className = 'sp';
        if (k === 'pic') { const im = document.createElement('img'); im.src = it.data || it.src; im.alt = ''; im.style.cssText = 'grid-column:span 3;width:100%;max-height:170px;object-fit:contain'; f.append(im); } else f.append(inp('YouTube 網址', 'input', it.src, v => it.src = v, 12, 'https://'));
        f.append(inp('標題（可不填）', 'input', it.title, v => it.title = v, k === 'pic' ? 9 : 6), inp('讀到哪一章才看得到', 'select', it.after, v => it.after = Number(v) || 0, k === 'pic' ? 12 : 6), inp('說明（可不填）', 'input', it.note, v => it.note = v, 12));
        const btn = (t, off, fn, c) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.disabled = off; b.onclick = fn; if (c) b.className = c; return b; };
        const mv = d => () => { const x = data.items.indexOf(it), y = data.items.indexOf(a[n + d]); [data.items[x], data.items[y]] = [data.items[y], data.items[x]]; keep(); draw(); };
        bar.append(btn('↑ 上移', n === 0, mv(-1)), btn('↓ 下移', n === a.length - 1, mv(1)), sp, btn('刪除', false, async () => { if (await A.ask('刪除這個項目？', '發布之前都可以按「放棄修改」還原。', false, '刪除')) { data.items.splice(data.items.indexOf(it), 1); keep(); draw(); } }, 'danger'));
        w.append(f, bar); w._it = it; return w;
      }) : [none])];
    }));
    keep(); say(''); if (focus) { const x = [...$('z-items').children].find(n => n._it === focus); if (x) { x.scrollIntoView({ block: 'center' }); x.querySelector('input').focus(); } }
  }
  const add = o => { const it = { kind: '', src: '', title: '', note: '', after: 0, ...o }; data.items.push(it); draw(it); };
  $('z-song').onclick = () => add({ kind: 'song' }); $('z-anim').onclick = () => add({ kind: 'anim' }); $('z-pic').onclick = () => $('z-file').click();
  $('z-file').onchange = async e => {
    const fs = [...e.target.files]; e.target.value = ''; let n = 0, bad = 0;
    for (const f of fs) { say('圖片處理中 ' + ++n + ' / ' + fs.length); try { const d = await A.shrink(f); data.items.push({ kind: 'pic', src: 'images/haven/' + Date.now().toString(36) + n + '.jpg', title: '', note: '', after: 0, data: d }); } catch (x) { bad++; } }
    draw(); if (bad) say('有 ' + bad + ' 張圖讀不到，請換 JPG 或 PNG。', 'bad');
  };
  $('z-undo').onclick = async () => { if (await A.ask('放棄修改？', '專區所有未發布的修改都會還原。', false, '放棄修改')) { data = copy(base); draw(); } };
  $('z-pub').onclick = async () => {
    if (!A.connected()) return A.setup();
    const b = data.items.find(i => !SR.gifts({ gift: [i] }).length); if (b) { draw(b); return say((b.title ? '「' + b.title + '」' : '有一支' + KIND[b.kind]) + '的網址不對，請貼 YouTube 的影片網址。', 'bad'); }
    $('z-pub').disabled = true; say('上傳中……');
    try {
      const at = await A.snapshot(), now = JSON.parse(await A.gh('/contents/' + P + '?ref=' + at.sha, { raw: true }));
      if (now.rev !== data.rev && !await A.ask('網站上有較新的版本', '專區在別的裝置改過。要用這裡的內容覆蓋嗎？', false, '覆蓋')) { $('z-pub').disabled = false; return say('已取消，什麼都沒有上傳。', 'bad'); }
      const next = { ...pure(data), rev: Date.now() }, tree = [{ path: P, mode: '100644', type: 'blob', content: JSON.stringify(next, null, 1) }];
      for (const i of data.items.filter(x => x.data)) { const r = await A.gh('/git/blobs', { method: 'POST', body: { content: i.data.split(',')[1], encoding: 'base64' } }); tree.push({ path: i.src, mode: '100644', type: 'blob', sha: r.sha }); }
      const t = await A.gh('/git/trees', { method: 'POST', body: { base_tree: at.tree, tree } });
      const c = await A.gh('/git/commits', { method: 'POST', body: { message: '更新影音專區', tree: t.sha, parents: [at.sha] } });
      await A.gh('/git/refs/heads/' + A.branch(), { method: 'PATCH', body: { sha: c.sha, force: false } });
      base = copy(next); data.rev = next.rev; keep(); say('已上傳，等待網站更新……', 'ok');
      for (let i = 0; i < 40; i++) {
        await new Promise(r => setTimeout(r, i ? 6000 : 1500));
        try { if ((await (await fetch(P + '?t=' + Date.now(), { cache: 'no-store' })).json()).rev >= next.rev) return say('已上線，讀者現在就看得到。', 'ok'); } catch (e) { /* 再等 */ }
      }
      say('已上傳成功，網站更新比平常久，稍後重新整理即可看到。', 'ok');
    } catch (e) { $('z-pub').disabled = false; say(e.message + '\n草稿仍在，可以再試一次。', 'bad'); }
  };
  const show = on => { chap.hidden = on; $('zv').hidden = !on; $('pub').hidden = on; $('t-zone').setAttribute('aria-pressed', on); };
  window.SRZ = { hide: () => show(false) };
  $('t-zone').onclick = async () => {
    SRG.hide(); document.querySelectorAll('[data-lang]').forEach(x => x.setAttribute('aria-pressed', false)); show(true); $('z-items').textContent = '讀取中……';
    try {
      const at = A.connected() ? (await A.snapshot()).sha : ''; chs = (await SR.loadIndex('li')).chapters.filter(c => c.status === 'published');
      base = at ? JSON.parse(await A.gh('/contents/' + P + '?ref=' + at, { raw: true })) : await (await fetch(P, { cache: 'no-store' })).json();
      let d = null; try { d = JSON.parse(localStorage.getItem(K)); } catch (e) { /* */ } data = d || copy(base); draw();
    } catch (e) { $('z-items').textContent = '讀取失敗：' + e.message; }
  };
})();
