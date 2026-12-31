/* 讀靈寫作台：草稿存在瀏覽器，按「發布」才以單一 commit 上傳到 GitHub */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), DK = 'srDrafts', CK = 'srConn';
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + SR.pad(d.getMonth() + 1) + '-' + SR.pad(d.getDate()); };
  const stamp = () => today() + '-' + Date.now().toString(36);
  const NAME = { zh: '讀靈世界', en: '數碼世界', li: '黎一然的小說' }, LS = ['zh', 'en', 'li'];
  const vn = v => lang === 'zh' ? SR.volName(v) : lang === 'li' ? '《' + v.title + '》' : 'Vol. ' + v.id + ' · ' + v.title;
  let lang = 'zh', cur = null, idx = {}, texts = {};
  let drafts = {}; try { drafts = JSON.parse(localStorage.getItem(DK)) || {}; } catch (e) { drafts = {}; }
  let conn = {}; try { conn = JSON.parse(sessionStorage.getItem(CK) || localStorage.getItem(CK)) || {}; } catch (e) { conn = {}; }
  const D = l => drafts[l] || (drafts[l] = { ch: {}, vol: [] });
  function keep() {
    try { localStorage.setItem(DK, JSON.stringify(drafts)); return true; }
    catch (e) { $('saved').textContent = '這台裝置無法儲存草稿，請先複製內文備份'; return false; }
  }

  /* ---------- GitHub ---------- */
  async function gh(path, opt = {}) {
    const r = await fetch('https://api.github.com/repos/' + encodeURIComponent(conn.owner) + '/' + encodeURIComponent(conn.repo) + path, {
      method: opt.method || 'GET', cache: 'no-store', body: opt.body ? JSON.stringify(opt.body) : undefined,
      headers: { Authorization: 'Bearer ' + conn.token, Accept: opt.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }
    });
    if (!r.ok) {
      const e = new Error(({ 401: '鑰匙無效或已過期，請到連線設定重新貼上。', 403: '這把鑰匙沒有寫入權限，請確認 Contents 是 Read and write。', 404: '找不到專案，請檢查帳號、專案名稱，以及鑰匙是否勾選了這個專案。' })[r.status] || 'GitHub 回應錯誤（' + r.status + '）');
      e.status = r.status; throw e;
    }
    return opt.raw ? r.text() : r.json();
  }
  const connected = () => !!(conn.owner && conn.repo && conn.token && conn.branch);
  async function snapshot() {
    const ref = await gh('/git/ref/heads/' + conn.branch);
    const c = await gh('/git/commits/' + ref.object.sha);
    return { sha: ref.object.sha, tree: c.tree.sha };
  }
  const readAt = async (l, sha) => JSON.parse(await gh('/contents/data/' + l + '/index.json?ref=' + sha, { raw: true }));

  /* ---------- 資料 ---------- */
  async function load(l) {
    if (connected()) idx[l] = await readAt(l, (await snapshot()).sha);
    else idx[l] = await SR.loadIndex(l);
  }
  function vols(l) { return idx[l].volumes.concat(D(l).vol.filter(v => !idx[l].volumes.some(x => x.id === v.id))).sort((a, b) => a.id - b.id); }
  function merged(l) {
    const m = new Map(idx[l].chapters.map(c => [c.id, { ...c }]));
    Object.values(D(l).ch).forEach(d => m.set(d.meta.id, { ...d.meta, _d: d }));
    return SR.sort([...m.values()]);
  }
  async function textOf(l, id) {
    const d = D(l).ch[id]; if (d && d.body != null) return d.body;
    const k = l + id; if (texts[k] != null) return texts[k];
    const c = idx[l].chapters.find(x => x.id === id);
    texts[k] = connected() ? await gh('/contents/data/' + l + '/' + SR.file(id) + '?ref=' + conn.branch, { raw: true }) : await SR.loadText(l, c);
    return texts[k];
  }

  /* ---------- 畫面 ---------- */
  function list() {
    const box = $('list'); box.replaceChildren();
    const all = merged(lang);
    vols(lang).forEach(v => {
      const h = document.createElement('h3'); h.textContent = vn(v); box.append(h);
      const cs = all.filter(c => c.vol === v.id);
      if (!cs.length) { const p = document.createElement('p'); p.className = 'note'; p.textContent = lang === 'li' ? '這本小說還沒有章節' : '這一卷還沒有章節'; box.append(p); }
      cs.forEach(c => {
        const b = document.createElement('button'); b.className = 'it' + (c._d && c._d.del ? ' del' : ''); b.setAttribute('aria-current', c.id === cur);
        [['i', SR.pad(c.num)], ['b', c.title || '（未命名）'], ['em', c._d ? (c._d.del ? '待刪除' : '未發布') : c.status === 'published' ? '已開卷' : '預告']].forEach(([t, x]) => { const n = document.createElement(t); n.textContent = x; if (t === 'em' && c._d) n.className = 'chg'; b.append(n); });
        b.onclick = () => open(c.id); box.append(b);
      });
    });
    const n = count(); $('pub').disabled = !n; $('pub').textContent = n ? '發布變更（' + n + '）' : '發布變更';
    $('conn').className = connected() ? 'ok' : 'no'; $('conn').textContent = connected() ? '已連線 ' + conn.owner + '/' + conn.repo : '尚未連線，草稿會先存在這台裝置';
  }
  const count = () => LS.reduce((s, l) => s + Object.keys(D(l).ch).length, 0);
  let opening = 0;
  async function open(id) {
    const t = ++opening, c = merged(lang).find(x => x.id === id); if (!c) return close();
    cur = id; list();
    $('empty').hidden = false; $('empty').textContent = '讀取中……'; $('ed').hidden = true;
    let body; try { body = await textOf(lang, id); } catch (e) { if (t === opening) $('empty').textContent = '讀取失敗：' + e.message; return; }
    if (t !== opening) return;
    $('e-vol').replaceChildren(...vols(lang).map(v => new Option(vn(v), v.id)));
    $('e-vol').value = c.vol; $('e-num').value = c.num; $('e-title').value = c.title; $('e-hex').value = c.hex || ''; $('e-desc').value = c.desc || ''; $('e-status').value = c.status; $('body').value = body;
    $('cast-f').hidden = lang === 'en';
    $('e-cast').querySelectorAll('input').forEach(i => { i.checked = (c.cast || []).includes(i.value); });
    extra(c, t); $('gf').replaceChildren(); $('gf-msg').textContent = ''; (c.gift || []).forEach(g => gift(g, ((D(lang).ch[id] || {}).files || {})[g.src]));
    $('jct-note').hidden = lang !== 'en';
    $('l-hex').textContent = lang === 'zh' ? '卦象／副標' : lang === 'li' ? '副標（可不填）' : '位址（如 0x00A1）';
    $('empty').hidden = true; $('ed').hidden = false; $('saved').textContent = ''; preview(); buttons();
  }
  function close() { cur = null; $('ed').hidden = true; $('empty').hidden = false; $('empty').textContent = '選一章開始編輯，或按「新增章節」。'; list(); }
  const HAN = /[\u3400-\u9fff]/; /* 含中文就算字數，純英文算單字 */
  const words = t => lang !== 'en' || HAN.test(t) ? t.replace(/\s/g, '').length : (t.match(/\S+/g) || []).length;
  function preview() { const t = $('body').value; $('pv').innerHTML = SR.render(t); $('cnt').textContent = words(t).toLocaleString() + ' 字'; }
  function buttons() { const d = D(lang).ch[cur]; $('undo').disabled = !d; $('del').textContent = d && d.del ? '取消刪除' : '刪除此章'; }
  function edit() {
    if (cur == null) return;
    const old = idx[lang].chapters.find(c => c.id === cur), d = D(lang).ch[cur] || { base: old ? old.updated : null, isNew: !old };
    const { _d, ...m } = merged(lang).find(c => c.id === cur);
    Object.assign(m, { vol: Number($('e-vol').value), num: Math.max(0, isNaN(parseInt($('e-num').value, 10)) ? 1 : parseInt($('e-num').value, 10)), title: $('e-title').value.trim(), hex: $('e-hex').value.trim(), desc: $('e-desc').value.trim(), status: $('e-status').value, words: words($('body').value) });
    if (lang !== 'en') m.cast = [...$('e-cast').querySelectorAll('input:checked')].map(i => i.value);
    if (!$('e-rift').disabled) { const r = Number($('e-rift').value); if (r) m.rift = r; else delete m.rift; }
    const rv = {}; $('rv').querySelectorAll('textarea').forEach(x => { rv[x.dataset.c] = x.value.trim(); });
    if (Object.keys(rv).length) m.reveal = rv; else delete m.reveal;
    const g = gather(d); if (g.length) m.gift = g; else delete m.gift;
    d.meta = m; d.body = $('body').value; d.del = false; D(lang).ch[cur] = d;
    if (keep()) $('saved').textContent = '草稿已存在這台裝置';
    list(); buttons();
  }
  let tm; $('body').addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(preview, 250); edit(); });
  ['e-vol', 'e-num', 'e-title', 'e-hex', 'e-desc', 'e-status'].forEach(i => $(i).addEventListener('input', edit));

  /* 裂隙與伏筆 */
  function row(id, text) {
    const x = SR_LOCKS.find(k => k.id === id); if (!x) return;
    const w = document.createElement('div'), b = document.createElement('b'), del = document.createElement('button'), ta = document.createElement('textarea');
    b.textContent = x.name + '｜' + x.lock; del.type = 'button'; del.textContent = '移除'; ta.rows = 2; ta.dataset.c = id; ta.value = text; ta.placeholder = '寫下讀者解封後會看到的答案'; ta.setAttribute('aria-label', b.textContent);
    ta.addEventListener('input', edit); del.onclick = () => { w.remove(); pick(); edit(); }; w.append(b, del, ta); $('rv').append(w);
  }
  function pick() {
    const used = [...$('rv').querySelectorAll('textarea')].map(x => x.dataset.c);
    $('rv-add').replaceChildren(new Option('＋ 加入一個伏筆', ''), ...SR_LOCKS.filter(x => !used.includes(x.id)).map(x => new Option(x.name + '｜' + x.lock, x.id)));
  }
  $('rv-add').onchange = () => { const id = $('rv-add').value; if (id) { row(id, ''); pick(); edit(); $('rv').lastElementChild.querySelector('textarea').focus(); } };
  $('e-rift').addEventListener('change', edit);
  async function extra(c, t) {
    $('rv').replaceChildren(); Object.entries(c.reveal || {}).forEach(([k, v]) => row(k, v)); pick();
    const o = lang === 'zh' ? 'en' : 'zh', s = $('e-rift'); s.disabled = true; $('rift-f').hidden = lang === 'li'; s.replaceChildren(new Option('讀取中……', '')); $('rift-back').hidden = true; if (lang === 'li') return;
    try { if (!idx[o]) await load(o); } catch (e) { s.replaceChildren(new Option('讀不到另一個世界的章節', '')); return; }
    if (t !== opening) return;
    const cs = merged(o), back = cs.find(k => k.rift === c.id);
    s.replaceChildren(new Option('不設定', ''), ...cs.map(k => new Option((o === 'zh' ? '第 ' + k.num + ' 章｜' : 'CH_' + SR.pad(k.num) + ' // ') + k.title, k.id)));
    const now = merged(lang).find(k => k.id === c.id); s.value = (now && now.rift) || ''; s.disabled = false;
    if (back) { $('rift-back').textContent = '另一個世界的「' + back.title + '」已經連到這一章，這裡不必再設定。'; $('rift-back').hidden = false; }
  }
  /* 讀完解鎖的圖片或影片。圖片先縮小存在草稿裡，發布時和章節一起上傳 */
  function gift(g, data) {
    const v = !g.src.startsWith('images/'), w = document.createElement('div'), im = document.createElement(v ? 'b' : 'img'), u = document.createElement('div'), cap = document.createElement('input'), del = document.createElement('button');
    w.dataset.src = g.src; if (data) w._data = data;
    if (v) { im.textContent = '影片'; const s = document.createElement('input'); s.className = 'src'; s.value = g.src; s.placeholder = '貼上 YouTube 網址'; s.setAttribute('aria-label', 'YouTube 網址'); s.addEventListener('input', () => { w.dataset.src = s.value.trim(); edit(); }); u.append(s); } else { im.src = data || g.src; im.alt = ''; }
    cap.className = 'cap'; cap.value = g.cap || ''; cap.placeholder = '說明文字（可不填）'; cap.setAttribute('aria-label', '說明文字'); cap.addEventListener('input', edit); u.className = 'u'; u.append(cap);
    del.type = 'button'; del.textContent = '移除'; del.onclick = () => { w.remove(); edit(); }; w.append(im, u, del); $('gf').append(w); return w;
  }
  function gather(d) {
    const f = {}, o = [...$('gf').children].map(w => { if (w._data) f[w.dataset.src] = w._data; return { src: w.dataset.src, cap: w.querySelector('.cap').value.trim() }; });
    if (Object.keys(f).length) d.files = f; else delete d.files; return o;
  }
  const shrink = f => new Promise((ok, no) => { const rd = new FileReader(); rd.onerror = no; rd.onload = () => { const m = new Image(); m.onerror = no; m.onload = () => { const k = Math.min(1, 1600 / Math.max(m.naturalWidth, m.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(m.naturalWidth * k); c.height = Math.round(m.naturalHeight * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(m, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .84)); }; m.src = rd.result; }; rd.readAsDataURL(f); });
  $('gf-yt').onclick = () => { gift({ src: '' }).querySelector('.src').focus(); edit(); };
  $('gf-img').onclick = () => $('gf-file').click();
  $('gf-file').onchange = async e => {
    const f = e.target.files[0], at = cur, l = lang; e.target.value = ''; if (!f) return; $('gf-msg').textContent = '圖片處理中……';
    try {
      const data = await shrink(f);
      if (cur !== at || lang !== l) return; $('gf-msg').textContent = ''; const w = gift({ src: 'images/unlock/' + l + '-' + Date.now().toString(36) + '.jpg' }, data); edit(); w.querySelector('.cap').focus();
    } catch (x) { $('gf-msg').textContent = '這張圖讀不到，請換 JPG 或 PNG。'; }
  };
  $('e-cast').append(...SR_CHARS.map(x => { const l = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.value = x.id; l.append(i, x.name); return l; }));
  $('e-cast').addEventListener('change', edit);

  function add(title, body) {
    const all = merged(lang), id = Math.max(0, ...all.map(c => c.id)) + 1, vol = vols(lang).at(-1).id;
    const num = Math.max(0, ...all.filter(c => c.vol === vol).map(c => c.num)) + 1;
    D(lang).ch[id] = { isNew: true, base: null, body: body || '', meta: { id, vol, num, title: title || '', hex: '', desc: '', status: 'published', words: words(body || ''), updated: '' } };
    keep(); return id;
  }
  $('new').onclick = () => { open(add()).then(() => $('e-title').focus()); };
  $('imp').onclick = () => $('file').click();
  /* 匯入整本草稿（備份檔）：全部放進這台裝置，不會發布 */
  async function book(o) {
    const l = LS.includes(o.lang) ? o.lang : 'li', t = D(l), dup = o.chapters.filter(c => t.ch[c.id]).length, site = await SR.loadIndex(l).catch(() => ({ chapters: [] }));
    if (!await ask('匯入 ' + o.chapters.length + ' 篇草稿？', '會放進「' + NAME[l] + '」，只存在這台裝置，不會發布。' + (dup ? '這台裝置上有 ' + dup + ' 篇同樣的草稿，會被蓋掉。' : ''), false, '匯入')) return;
    for (const { body, seal, ...m } of o.chapters) { const on = site.chapters.find(c => c.id === m.id); t.ch[m.id] = { isNew: !on, base: on ? on.updated : null, body: body || '', meta: { ...m, words: words(body || ''), updated: '' }, ...(seal ? { seal } : {}) }; }
    const b = document.querySelector('[data-lang="' + l + '"]'), saved = keep(); await b.onclick(); await open(o.chapters[0].id);
    if (!saved) await ask('草稿存不下', '這個瀏覽器的空間不夠，關掉頁面草稿會不見。', false);
  }
  $('file').onchange = async e => {
    const jf = [...e.target.files].find(f => /\.json$/i.test(f.name));
    if (jf) { let o; try { o = JSON.parse(await jf.text()); if (!Array.isArray(o.chapters) || !o.chapters.length) throw 0; } catch (x) { o = null; } e.target.value = ''; if (!o) return void ask('讀不到這個檔案', '請選寫作台的備份檔（.json）或文字檔（.txt）。', false); return book(o); }
    const fs = [...e.target.files].sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant', { numeric: true })); let id;
    for (const f of fs) {
      const buf = await f.arrayBuffer(); let t;
      try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (x) { t = new TextDecoder('big5').decode(buf); }
      id = add(f.name.replace(/\.(txt|md)$/i, '').replace(/^\s*(第\s*\S+?\s*章|\d+)[\s、.．:：_-]*/, ''), t.replace(/^\uFEFF/, ''));
    }
    e.target.value = ''; if (id) open(id);
  };
  function ask(title, text, input, yes) {
    $('a-t').textContent = title; $('a-p').textContent = text; $('a-l').hidden = !input; $('a-i').value = ''; $('a-y').textContent = yes || '確定';
    const d = $('d-ask'); d.returnValue = ''; d.showModal();
    return new Promise(r => d.addEventListener('close', () => r(d.returnValue === 'yes' ? (input ? $('a-i').value.trim() : true) : null), { once: true }));
  }
  $('vol').onclick = async () => { const t = await (lang === 'li' ? ask('新增一本小說', '輸入書名。它會有自己的封面和目錄，之後新增的章節預設放進這一本。', true) : ask('新增一卷', '新卷會排在最後，之後新增的章節預設放進這一卷。', true)); if (t) { D(lang).vol.push({ id: Math.max(...vols(lang).map(v => v.id)) + 1, title: t }); keep(); cur == null ? list() : open(cur); } };
  $('undo').onclick = async () => { const isNew = D(lang).ch[cur].isNew; if (await ask('放棄修改？', isNew ? '這一章尚未發布，放棄後內文無法找回。' : '會回到網站上目前的版本。', false, '放棄修改')) { delete D(lang).ch[cur]; keep(); isNew ? close() : open(cur); } };
  $('del').onclick = async () => {
    const d = D(lang).ch[cur];
    if (d && d.del) { d.del = false; keep(); return open(cur); }
    if (d && d.isNew) return $('undo').onclick();
    if (await ask('刪除此章？', '發布後網站上就看不到這一章。', false, '標記刪除')) { edit(); D(lang).ch[cur].del = true; keep(); list(); buttons(); }
  };
  $('bak').onclick = async () => {
    const b = $('bak'); b.disabled = true;
    try {
      const out = { date: today(), lang, volumes: vols(lang), chapters: [] };
      for (const { _d, ...c } of merged(lang)) out.chapters.push({ ...c, body: await textOf(lang, c.id) });
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' })); a.download = '讀靈師備份_' + lang + '_' + today() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch (e) { await ask('備份失敗', e.message, false); }
    b.disabled = false;
  };
  document.querySelectorAll('[data-lang]').forEach(b => b.onclick = async () => {
    lang = b.dataset.lang; $('vol').textContent = lang === 'li' ? '新增一本' : '新增一卷'; $('seesite').href = lang === 'li' ? 'haven.html' : 'chapters.html'; if (window.SRG) SRG.hide(); if (window.SRZ) SRZ.hide(); document.querySelectorAll('[data-lang]').forEach(x => x.setAttribute('aria-pressed', x === b));
    try { if (!idx[lang]) await load(lang); close(); } catch (e) { fail(e); }
  });
  const fail = e => { $('list').textContent = ''; $('empty').hidden = false; $('ed').hidden = true; $('empty').textContent = '章節清單讀取失敗：' + e.message; };

  /* ---------- 連線 ---------- */
  $('set').onclick = () => {
    const h = location.hostname.match(/^([^.]+)\.github\.io$/), p = location.pathname.split('/')[1];
    $('s-owner').value = conn.owner || (h ? h[1] : 'bboa0308-coder'); $('s-repo').value = conn.repo || (h ? (p && !p.includes('.') ? p : h[0]) : 'soul-reader');
    $('s-token').value = conn.token || ''; try { $('s-keep').checked = !!localStorage.getItem(CK); } catch (e) { /* */ } $('s-msg').textContent = ''; $('d-set').showModal();
  };
  $('s-ok').onclick = async () => {
    const old = conn; conn = { owner: $('s-owner').value.trim(), repo: $('s-repo').value.trim(), token: $('s-token').value.trim() };
    if (!conn.owner || !conn.repo || !conn.token) { conn = old; $('s-msg').textContent = '三個欄位都要填。'; return; }
    $('s-ok').disabled = true; $('s-msg').textContent = '測試中……';
    try {
      const r = await gh(''); if (r.permissions && !r.permissions.push) throw new Error('這把鑰匙沒有寫入權限。');
      conn.branch = r.default_branch; idx = {}; texts = {}; await load('zh'); if (lang !== 'zh') await load(lang);
      try { sessionStorage.setItem(CK, JSON.stringify(conn)); $('s-keep').checked ? localStorage.setItem(CK, JSON.stringify(conn)) : localStorage.removeItem(CK); } catch (e) { /* */ }
      $('d-set').close(); list();
    } catch (e) { conn = old; $('s-msg').textContent = e.message; }
    $('s-ok').disabled = false;
  };
  $('s-out').onclick = () => { conn = {}; try { sessionStorage.removeItem(CK); localStorage.removeItem(CK); } catch (e) { /* */ } $('s-token').value = ''; $('s-msg').textContent = '已從這台裝置清除。'; list(); };

  /* ---------- 發布 ---------- */
  const say = (t, c) => { $('msg').textContent = t; $('msg').className = c || ''; };
  $('pub').onclick = () => {
    if (!connected()) return $('set').onclick();
    $('p-list').replaceChildren(...LS.flatMap(l => Object.values(D(l).ch).map(d => {
      const w = document.createElement('label'); w.className = 'chk'; const i = document.createElement('input'); i.type = 'checkbox'; i.checked = l === lang && d.meta.id === cur; i.dataset.k = l + ':' + d.meta.id;
      const e = document.createElement('em'); e.textContent = NAME[l] + '・' + (d.del ? '刪除' : d.isNew ? '新章' : '修改') + (d.del ? '' : d.meta.status === 'published' ? '・開卷' : '・預告');
      w.append(i, (l !== 'en' ? (SR.solo(d.meta) ? '' : '第 ' + d.meta.num + ' 章　') : 'CH ' + d.meta.num + '　') + (d.meta.title || '（未命名）'), e); return w;
    })));
    say(''); $('p-ok').disabled = false; $('d-pub').showModal();
  };
  async function commit(picked, force) {
    const at = await snapshot(), tree = [], done = [], rev = Date.now(), next = {};
    for (const l of LS) {
      const ds = picked.filter(p => p.l === l); if (!ds.length) continue;
      const j = await readAt(l, at.sha), clash = ds.filter(p => !p.d.isNew && (j.chapters.find(c => c.id === p.id) || {}).updated !== p.d.base);
      if (clash.length && !force) { const e = new Error('clash'); e.clash = clash.map(p => p.d.meta.title); throw e; }
      D(l).vol.forEach(v => { if (!j.volumes.some(x => x.id === v.id)) j.volumes.push(v); });
      for (const { d } of ds) if (!d.del) for (const [path, u] of Object.entries({ ...d.files, ...d.seal })) { const b = await gh('/git/blobs', { method: 'POST', body: { content: u.split(',')[1], encoding: 'base64' } }); tree.push({ path, mode: '100644', type: 'blob', sha: b.sha }); }
      ds.forEach(({ id, d }) => {
        let nid = id;
        if (d.isNew && j.chapters.some(c => c.id === id)) nid = Math.max(...j.chapters.map(c => c.id), ...ds.map(x => x.id)) + 1;
        const had = j.chapters.some(c => c.id === nid); j.chapters = j.chapters.filter(c => c.id !== nid);
        const path = 'data/' + l + '/' + SR.file(nid);
        if (d.del) { if (had) tree.push({ path, mode: '100644', type: 'blob', sha: null }); }
        else { j.chapters.push({ ...d.meta, id: nid, updated: stamp() }); tree.push({ path, mode: '100644', type: 'blob', content: d.body.replace(/\r/g, '').trim() + '\n' }); }
        done.push({ l, id });
      });
      j.chapters = SR.sort(j.chapters); j.rev = rev; next[l] = j;
      tree.push({ path: 'data/' + l + '/index.json', mode: '100644', type: 'blob', content: JSON.stringify(j, null, 1) });
    }
    const t = await gh('/git/trees', { method: 'POST', body: { base_tree: at.tree, tree } });
    const c = await gh('/git/commits', { method: 'POST', body: { message: '更新小說章節（' + picked.length + '）', tree: t.sha, parents: [at.sha] } });
    await gh('/git/refs/heads/' + conn.branch, { method: 'PATCH', body: { sha: c.sha, force: false } });
    return { rev, done, next };
  }
  $('p-ok').onclick = async () => {
    const picked = [...$('p-list').querySelectorAll('input:checked')].map(i => { const [l, id] = i.dataset.k.split(':'); return { l, id: Number(id), d: D(l).ch[id] }; });
    if (!picked.length) return say('請至少勾選一章。', 'bad');
    const bad = picked.find(p => !p.d.del && (!p.d.meta.title || !p.d.body.trim()));
    if (bad) return say('有章節還沒填章名或內文：第 ' + bad.d.meta.num + ' 章。', 'bad');
    const same = picked.find(p => !p.d.del && merged(p.l).some(c => c.id !== p.id && !(c._d && c._d.del) && c.vol === p.d.meta.vol && c.num === p.d.meta.num));
    const blank = picked.find(p => !p.d.del && Object.values(p.d.meta.reveal || {}).some(v => !v));
    if (blank) return say('「' + blank.d.meta.title + '」有伏筆還沒寫答案，請填寫或移除。', 'bad');
    const early = picked.find(p => !p.d.del && p.d.meta.status !== 'published' && (p.d.meta.gift || []).length);
    if (early) return say('「' + early.d.meta.title + '」還是預告，解鎖的圖片或影片會提前曝光。請改成正式開卷，或先移除。', 'bad');
    const link = picked.find(p => !p.d.del && (p.d.meta.gift || []).length !== SR.gifts(p.d.meta).length);
    if (link) return say('「' + link.d.meta.title + '」的影片網址不對，請貼 YouTube 的影片網址。', 'bad');
    if (same) return say('同一卷裡有兩個第 ' + same.d.meta.num + ' 章，請先改章號。', 'bad');
    $('p-ok').disabled = true; say('上傳中……');
    const frozen = picked.map(p => ({ ...p, d: JSON.parse(JSON.stringify(p.d)) }));
    let res, force = false;
    for (let n = 0; n < 3 && !res; n++) {
      try { res = await commit(frozen, force); }
      catch (e) {
        if (e.clash) { if (await ask('網站上有較新的版本', '「' + e.clash.join('」「') + '」在別的裝置改過。要用這裡的內容覆蓋嗎？', false, '覆蓋')) { force = true; continue; } say('已取消，什麼都沒有上傳。', 'bad'); break; }
        if ((e.status === 422 || e.status === 409) && n < 2) continue;
        say(e.message + '\n草稿仍在，可以再試一次。', 'bad'); break;
      }
    }
    if (!res) { $('p-ok').disabled = false; return; }
    frozen.forEach(p => { const now = D(p.l).ch[p.id]; if (now && JSON.stringify(now) === JSON.stringify(p.d)) delete D(p.l).ch[p.id]; else if (now) { const s = res.next[p.l].chapters.find(c => c.id === p.id); if (s) { now.isNew = false; now.base = s.updated; } } delete texts[p.l + p.id]; });
    Object.keys(res.next).forEach(l => { idx[l] = res.next[l]; D(l).vol = D(l).vol.filter(v => !res.next[l].volumes.some(x => x.id === v.id)); });
    keep(); idx[lang] && merged(lang).some(c => c.id === cur) ? open(cur) : close();
    say('已上傳，等待網站更新……', 'ok');
    const l = Object.keys(res.next)[0];
    for (let i = 0; i < 40; i++) {
      await new Promise(r => setTimeout(r, i ? 6000 : 1500));
      try { const j = await (await fetch('data/' + l + '/index.json?t=' + Date.now(), { cache: 'no-store' })).json(); if (j.rev >= res.rev) return say('已上線，讀者現在就看得到。', 'ok'); } catch (e) { /* 再等 */ }
    }
    say('已上傳成功，網站更新比平常久，稍後重新整理即可看到。', 'ok');
  };

  window.SRA = { shrink, gh, snapshot, connected, ask, branch: () => conn.branch, setup: () => $('set').onclick() };
  window.addEventListener('beforeunload', () => { if (cur != null) keep(); });
  load('zh').then(close).catch(e => { if (conn.token) { const m = e.message; conn = {}; SR.loadIndex('zh').then(j => { idx.zh = j; close(); $('conn').textContent = m; }).catch(fail); } else fail(e); });
})();
