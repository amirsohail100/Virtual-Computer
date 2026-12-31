// Searchable list of every shortcut: F1 or Win+/
const nice = c => c.replace(/Key|Digit/g, '').replace('Meta', 'Win/Cmd').replace('Arrow', '').replace('Backquote', '`').replace('Slash', '/').replace('Comma', ',');
APPS.shortcuts = { name: 'Keyboard Shortcuts', icon: '', open(body) {
  small(body, 560, 440);
  const table = el('table'), find = el('input', { placeholder: 'Search shortcuts', ariaLabel: 'Search shortcuts' });
  const rows = [...[...keymap.values()].map(k => [nice(k.combo), k.label, k.os]),
    ['Alt+Space / Ctrl+Space', 'Search', 'QuadraOS'], ['Ctrl+Shift+F', 'Focus mode', 'QuadraOS'], ['Esc', 'Close search and panels', 'All'], ['Ctrl+C / X / V / Z / A', 'Edit text', 'Browser'],
    ...overridden.map(k => [nice(k.combo), k.label + ' (not active: higher priority wins)', k.os])];
  const draw = () => table.replaceChildren(...rows.filter(r => r.join(' ').toLowerCase().includes(find.value.toLowerCase())).map(r => el('tr', {}, ...r.map(v => el('td', { textContent: v })))));
  find.oninput = draw;
  body.append(find, el('small', { textContent: 'Ctrl+Alt can replace Win/Cmd. Fullscreen lets Chrome and Edge pass more system keys.' }), el('div', { className: 'scroll' }, table));
  draw();
}};
bind('Windows', 'F1', 'Shortcut help', act.open('shortcuts'));
bind('Windows', 'Meta+Slash', 'Shortcut help', act.open('shortcuts'));
