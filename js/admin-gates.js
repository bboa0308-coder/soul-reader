/* 寫作台：九門欄位。草稿存在瀏覽器，按「發布九門變更」才上傳 data/gates.json */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), K = 'srGates', A = window.SRA, chap = document.querySelector('.grid:not([id])');
  let base = null, data = null, cur = 0;
  const ok = u => !u || /^(https:\/\/\S+|[\w./-]+\.html([?#]\S*)?)$/.test(u);
  const say = (t, c) => { $('g-msg').textContent = t; $('g-msg').style.color = c === 'bad' ? 'var(--bad)' : c === 'ok' ? 'var(--ok)' : ''; };
  const dirty = () => JSON.stringify(data.gates) !== JSON.stringify(base.gates);
  async function fetchBase() { return A.connected() ? JSON.parse(await A.gh('/contents/data/gates.json?ref=' + A.branch() + '&t=' + Date.now(), { raw: true })) : (await fetch('data/gates.json', { cache: 'no-store' })).json(); }
  function keep() {
    try { dirty() ? localStorage.setItem(K, JSON.stringify(data)) : localStorage.removeItem(K); $('g-saved').textContent = dirty() ? '草稿已存在這台裝置' : ''; } catch (e) { $('g-saved').textContent = '這台裝置無法儲存草稿'; }
    $('g-pub').disabled = $('g-undo').disabled = !dirty(); menu();
  }
  function menu() {
    let v = ''; $('g-list').replaceChildren(...data.gates.flatMap((g, i) => {
      const o = []; if (g.vol !== v) { const h = document.createElement('h3'); h.textContent = v = g.vol; o.push(h); }
      const b = document.createElement('button'), n = document.createElement('i'), t = document.createElement('b'), m = document.createElement('em');
      b.className = 'it'; b.setAttribute('aria-current', i === cur); n.textContent = i + 1; t.textContent = g.zh; m.textContent = JSON.stringify(g) !== JSON.stringify(base.gates[i]) ? '未發布' : g.items.length + ' 項'; if (m.textContent === '未發布') m.className = 'chg';
      b.append(n, t, m); b.onclick = () => { cur = i; draw(); }; o.push(b); return o;
    }));
  }
  function field(label, tag, val, set, span, ph) {
    const l = document.createElement('label'), i = document.createElement(tag); l.textContent = label; l.style.gridColumn = 'span ' + span; i.value = val || ''; if (ph) i.placeholder = ph; if (tag === 'textarea') i.rows = 3;
    i.oninput = () => { set(tag === 'textarea' ? i.value : i.value.trim()); keep(); }; l.append(i); return l;
  }
  function draw(focus) {
    const g = data.gates[cur]; $('g-name').textContent = g.vol + '｜' + g.zh; $('g-ct').value = g.cta[0]; $('g-cu').value = g.cta[1];
    $('g-items').replaceChildren(...g.items.map((it, i) => {
      const w = document.createElement('div'), f = document.createElement('div'), bar = document.createElement('div'); w.className = 'gi'; f.className = 'f'; bar.className = 'bar';
      f.append(field('項目名稱', 'input', it.name, v => it.name = v, 4), field('一句介紹（可不填）', 'input', it.note, v => it.note = v, 8), field('網址（YouTube、文章或商品頁，可不填）', 'input', it.url, v => it.url = v, 12, 'https://'), field('短文（可不填，按 Enter 換行就是新段落）', 'textarea', it.body, v => it.body = v, 12));
      const btn = (t, off, fn, c) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.disabled = off; b.onclick = fn; if (c) b.className = c; return b; };
      const mv = d => () => { g.items.splice(i + d, 0, g.items.splice(i, 1)[0]); keep(); draw(); };
      const sp = document.createElement('span'); sp.className = 'sp';
      bar.append(btn('↑ 上移', i === 0, mv(-1)), btn('↓ 下移', i === g.items.length - 1, mv(1)), sp, btn('刪除', false, async () => { if (await A.ask('刪除「' + (it.name || '未命名') + '」？', '發布之前都可以按「放棄修改」還原。', false, '刪除')) { g.items.splice(i, 1); keep(); draw(); } }, 'danger'));
      w.append(f, bar); return w;
    }));
    keep(); say(''); if (focus) { const x = $('g-items').lastElementChild; x.scrollIntoView({ block: 'center' }); x.querySelector('input').focus(); }
  }
  $('g-ct').oninput = () => { data.gates[cur].cta[0] = $('g-ct').value.trim(); keep(); };
  $('g-cu').oninput = () => { data.gates[cur].cta[1] = $('g-cu').value.trim(); keep(); };
  $('g-add').onclick = () => { data.gates[cur].items.push({ name: '', note: '', url: '', body: '' }); draw(true); };
  $('g-undo').onclick = async () => { if (await A.ask('放棄修改？', '九門的所有未發布修改都會還原。', false, '放棄修改')) { data = JSON.parse(JSON.stringify(base)); draw(); } };
  $('g-pub').onclick = async () => {
    if (!A.connected()) return A.setup();
    for (const [i, g] of data.gates.entries()) {
      const b = g.items.find(x => !x.name || !ok(x.url));
      if (b || !ok(g.cta[1])) { cur = i; draw(); return say(b ? (b.name ? '「' + b.name + '」的網址格式不對，請以 https:// 開頭。' : '「' + g.zh + '」有項目還沒填名稱。') : '主要按鈕的網址格式不對，請以 https:// 開頭。', 'bad'); }
    }
    $('g-pub').disabled = true; say('上傳中……');
    try {
      const at = await A.snapshot(), now = JSON.parse(await A.gh('/contents/data/gates.json?ref=' + at.sha, { raw: true }));
      if (now.rev !== data.rev && !await A.ask('網站上有較新的版本', '九門欄位在別的裝置改過。要用這裡的內容覆蓋嗎？', false, '覆蓋')) { $('g-pub').disabled = false; return say('已取消，什麼都沒有上傳。', 'bad'); }
      const next = { ...data, rev: Date.now() };
      const t = await A.gh('/git/trees', { method: 'POST', body: { base_tree: at.tree, tree: [{ path: 'data/gates.json', mode: '100644', type: 'blob', content: JSON.stringify(next, null, 1) }] } });
      const c = await A.gh('/git/commits', { method: 'POST', body: { message: '更新九門欄位', tree: t.sha, parents: [at.sha] } });
      await A.gh('/git/refs/heads/' + A.branch(), { method: 'PATCH', body: { sha: c.sha, force: false } });
      base = JSON.parse(JSON.stringify(next)); data.rev = next.rev; keep(); say('已上傳，等待網站更新……', 'ok');
      for (let i = 0; i < 40; i++) {
        await new Promise(r => setTimeout(r, i ? 6000 : 1500));
        try { if ((await (await fetch('data/gates.json?t=' + Date.now(), { cache: 'no-store' })).json()).rev >= next.rev) return say('已上線，讀者現在就看得到。', 'ok'); } catch (e) { /* 再等 */ }
      }
      say('已上傳成功，網站更新比平常久，稍後重新整理即可看到。', 'ok');
    } catch (e) { $('g-pub').disabled = false; say(e.message + '\n草稿仍在，可以再試一次。', 'bad'); }
  };
  const show = on => { chap.hidden = on; $('gv').hidden = !on; $('pub').hidden = on; $('t-gates').setAttribute('aria-pressed', on); };
  window.SRG = { hide: () => show(false) };
  $('t-gates').onclick = async () => {
    if (window.SRZ) SRZ.hide();
    document.querySelectorAll('[data-lang]').forEach(x => x.setAttribute('aria-pressed', false)); show(true); $('g-items').textContent = '讀取中……';
    try { base = await fetchBase(); let d = null; try { d = JSON.parse(localStorage.getItem(K)); } catch (e) { /* */ } data = d || JSON.parse(JSON.stringify(base)); draw(); }
    catch (e) { $('g-items').textContent = '讀取失敗：' + e.message; }
  };
})();
