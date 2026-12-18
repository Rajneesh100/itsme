// ─── Dark / Light: one button in the nav; the choice is kept in this browser ───
(function () {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const label = () => root.dataset.theme === 'dark' ? 'Light' : 'Dark';
  function apply(t) {
    if (t === 'dark') root.dataset.theme = 'dark'; else delete root.dataset.theme;
    if (meta) meta.setAttribute('content', t === 'dark' ? '#121212' : '#fefefe');
    document.querySelectorAll('.theme-toggle').forEach(b => {
      b.innerHTML = '<span class="tt-icon" aria-hidden="true">◐</span><span class="tt-word">' + label() + '</span>';
      b.title = label() + ' mode';
      b.setAttribute('aria-pressed', String(t === 'dark'));
    });
  }
  apply(root.dataset.theme === 'dark' ? 'dark' : 'light');
  document.addEventListener('click', e => {
    const b = e.target.closest('.theme-toggle');
    if (!b) return;
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', t); } catch (err) {}
    apply(t);
  });
})();
