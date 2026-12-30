// Pinned apps stay in place while running; clicking one focuses its window
document.addEventListener('DOMContentLoaded', () => {
  const pins = $('#pins');
  const taskFor = title => [...tasks.children].find(t => t.title === title);
  const sync = () => {
    const seen = new Set();
    const pinned = [...pins.children].map(p => p.title);
    [...tasks.children].forEach(t => {
      t.classList.toggle('dup', pinned.includes(t.title) && !seen.has(t.title));
      seen.add(t.title);
    });
    [...pins.children].forEach(p => {
      p.classList.toggle('running', seen.has(p.title));
      p.classList.toggle('active', !!taskFor(p.title)?.classList.contains('active'));
    });
  };
  pins.addEventListener('click', e => {
    const task = taskFor(e.target.closest('button')?.title);
    if (task) { e.stopPropagation(); task.click(); sync(); }
  }, true);
  const watch = new MutationObserver(sync);
  watch.observe(tasks, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'title'] });
  watch.observe(pins, { childList: true });
  // observers run after each change, so toggling the same class again is a no-op
  sync();
});
