(() => {
  const normalize = value => String(value || '')
    .replace(/[\u2010-\u2015]/g, '-').replace(/[^a-zA-Z0-9]+/g, ' ').trim().toLowerCase();
  async function updateMetrics() {
    try {
      const response = await fetch('data/scholar_stats.json', { cache: 'no-cache' });
      if (!response.ok) return;
      const stats = await response.json();
      const meta = stats.metadata || {};
      document.querySelectorAll('[data-scholar-stat]').forEach(node => {
        const value = meta[node.dataset.scholarStat];
        if (Number.isInteger(value) && value >= 0) node.textContent = String(value);
      });
      const byTitle = new Map(Object.values(stats.papers || {}).filter(p => p && p.title)
        .map(p => [normalize(p.title), p.citations]));
      document.querySelectorAll('[data-scholar-title]').forEach(node => {
        const count = byTitle.get(normalize(node.dataset.scholarTitle));
        if (Number.isInteger(count) && count >= 0)
          node.textContent = count + (count === 1 ? ' citation' : ' citations');
      });
      const date = new Date(meta.last_updated);
      if (Number.isFinite(date.getTime())) {
        const label = new Intl.DateTimeFormat('en', {dateStyle:'medium', timeZone:'UTC'}).format(date);
        document.querySelectorAll('[data-scholar-status]').forEach(node => {
          node.textContent = 'Google Scholar · updated ' + label;
        });
      }
    } catch (_) {
      // The HTML retains values from the last successful synchronization.
    }
  }
  updateMetrics();
})();
