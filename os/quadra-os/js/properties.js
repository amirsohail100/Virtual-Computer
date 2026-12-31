// File details, like the Windows 11 details pane
const storeSet = store.set;
store.set = (key, value) => {
  if (key === 'files') {
    const old = getFiles(), times = store.get('times', {}), now = Date.now();
    Object.keys(value).forEach(f => { times[f] ||= { created: now, modified: now }; if (old[f] !== value[f]) times[f].modified = now; });
    storeSet('times', times);
  }
  storeSet(key, value);
};
const detailsOf = path => {
  const text = getFiles()[path] ?? '', bytes = new Blob([text]).size, t = store.get('times', {})[path];
  const ext = path.includes('.') ? path.split('.').pop().toUpperCase() : 'File';
  const date = v => v ? new Date(v).toLocaleString('en-IN') : 'Not recorded';
  return el('dl', { className: 'details' }, ...[['Name', base(path)], ['Type', ext + ' file'], ['Path', 'This PC\\Quadra Drive (C:)\\' + path.replaceAll('/', '\\')],
    ['Size', `${(bytes / 1048576).toFixed(4)} MB (${bytes} bytes)`], ['Lines', text.split('\n').length], ['Words', text.trim() ? text.trim().split(/\s+/).length : 0], ['Characters', text.length],
    ['Created', date(t?.created)], ['Modified', date(t?.modified)]].flatMap(([k, v]) => [el('dt', { textContent: k }), el('dd', { textContent: v })]));
};
const openText = editor;
editor = (body, path = 'notes.txt') => {
  openText(body, path);
  const pane = el('aside', { className: 'props', hidden: true });
  const head = el('div', { className: 'filehead' }, pic('file'), el('b', { textContent: base(path) }),
    tool('← Folder', () => fileManager(body, parent(path))),
    tool('ⓘ Details', () => { pane.hidden = !pane.hidden; pane.replaceChildren(detailsOf(path)); }));
  body.prepend(head);
  body.append(pane);
};
addEventListener('click', e => {
  const item = e.target.closest('.fx main button');
  if (!item) return;
  const fx = item.closest('.fx'), dir = fx.querySelector('.crumb').textContent.split('›').slice(2).map(s => s.trim()).join('/');
  const path = dir ? `${dir}/${item.textContent}` : item.textContent;
  if (path in getFiles()) fx.querySelector('figure').replaceChildren(pic('file'), detailsOf(path));
});
