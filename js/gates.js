/* 三卷九門：各門的項目放在 data/gates.json，用寫作台的「九門欄位」增減 */
(function () {
  const box = document.querySelector('[data-gate]'); if (!box) return;
  const e = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ok = u => /^(https:\/\/|[\w./-]+\.html([?#].*)?$)/.test(u || ''), out = u => u.startsWith('https');
  const at = u => `href="${e(u)}"${out(u) ? ' target="_blank" rel="noopener"' : ''}`;
  fetch('data/gates.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.json(); }).then(j => {
    const g = j.gates.find(x => x.id === box.dataset.gate); if (!g) return;
    const open = g.items.filter(i => ok(i.url) || i.body), soon = g.items.filter(i => !ok(i.url) && !i.body), who = (window.SR_CHARS || []).find(c => c.id === g.guide);
    const row = i => { const t = `<b>${e(i.name)}</b>${i.note ? `<span>${e(i.note)}</span>` : ''}`;
      return i.body ? `<details class="gx-i"><summary>${t}<i aria-hidden="true">＋</i></summary><div>${i.body.split(/\n+/).map(p => `<p>${e(p)}</p>`).join('')}${ok(i.url) ? `<a class="gx-more" ${at(i.url)}>前往 ${out(i.url) ? '↗' : '→'}</a>` : ''}</div></details>` : `<a class="gx-i" ${at(i.url)}>${t}<i aria-hidden="true">${out(i.url) ? '↗' : '→'}</i></a>`; };
    box.innerHTML = (who || (g.cta && ok(g.cta[1]) && !box.dataset.plain) ? `<div class="gx-top">${who ? `<p>引路人　<a href="characters.html#${e(who.id)}">${e(who.name)}</a></p>` : ''}${g.cta && ok(g.cta[1]) ? `<a class="gx-go" ${at(g.cta[1])}>${e(g.cta[0])} ${out(g.cta[1]) ? '↗' : '→'}</a>` : ''}</div>` : '') +
      (open.length ? `<div class="gx-list">${open.map(row).join('')}</div>` : '') + (soon.length ? `<div class="gx-soon"><h3>整理中</h3><p>${soon.map(i => `<span>${e(i.name)}</span>`).join('')}</p></div>` : '');
  }).catch(() => { box.innerHTML = '<p>內容暫時讀不到，請重新整理頁面。</p>'; });
})();
