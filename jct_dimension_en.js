/* JCT 終端頁內容（文字取自原設計稿 jct_terminal_background.png） */
(function () {
  const $ = id => document.getElementById(id);
  const nav = [['PROLOGUE', 'enter_story_en.html'], ['HOME', 'chapter1_en.html'], ['ABOUT', 'about_en.html'], ['WORLDVIEW', 'worldview_en.html'], ['PARALLEL', 'paralleluniverse_en.html'], ['ARCHIVES', 'chapters_en.html'], ['CINEMATICS', 'cinematics_en.html'], ['繁中', 'chapter1.html']];
  const links = nav.map(([t, h]) => `<a href="${h}"${h === 'chapter1_en.html' ? ' class="is-current" aria-current="page"' : ''}>${t}</a>`).join('');
  $('navigationList').innerHTML = links;
  $('mobileNavigationList').innerHTML = links;
  $('diagnosticText').textContent = 'X: -14.0001   Y: 8.7234   Z: 3.14159\nW:  6.28318  Q: 9.42477  ∴ : ∞';
  $('observerList').innerHTML = [['OBSERVER ID', '000'], ['ACCESS LEVEL', 'AUTHOR'], ['DIMENSIONAL STATUS', 'UNDEFINED']].map(([a, b]) => `<div class="observer-row"><span>${a}</span><strong>${b}</strong></div>`).join('');
  $('leftParagraphs').innerHTML = ['You are not here by chance.<br>You are a reader of echoes, a witness beyond the veil.', 'Stories are not bound by time—<br>they are vectors.', 'Every record is a doorway.<br>Every truth, a choice.', 'The universe observes. The question is—<br>are you ready to be seen?'].map(p => `<p>${p}</p>`).join('');
  $('metricsList').innerHTML = [['REALITY COHERENCE', 87.3], ['DIMENSIONAL STABILITY', 94.1]].map(([a, v]) => `<div class="metric-block"><div class="metric-label">${a}</div><div class="metric-value">${v}%</div><div class="metric-track"><span style="width:${v}%"></span></div></div>`).join('');
  $('archiveOneMeta').textContent = 'X: 3.6889  Y: -7.1118  Z: 0.6180';
  $('archiveTwoMeta').textContent = 'X: -0.0001  Y: 0.0002  Z: -1.0000';
  const b = $('mobileMenuButton'), m = $('mobileNavigation');
  b.addEventListener('click', () => {
    const on = !m.classList.contains('is-open');
    m.classList.toggle('is-open', on); m.classList.toggle('active', on); b.classList.toggle('is-open', on);
    b.setAttribute('aria-expanded', on);
  });
})();
