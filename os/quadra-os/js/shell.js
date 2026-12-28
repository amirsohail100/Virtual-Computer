const live = $('#live'), ctx = live.getContext('2d');
let wall = store.get('live', 'ribbons'), last = 0;
document.body.dataset.glass = store.get('glass', 'frost');
const stars = Array.from({ length: 140 }, () => [Math.random(), Math.random(), Math.random() + .3]);
const still = matchMedia('(prefers-reduced-motion: reduce)');

function paint(t) {
  const w = live.width = innerWidth, h = live.height = innerHeight, s = t / 1000;
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#0b1d3a'); g.addColorStop(1, '#190b30');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  if (wall === 'aurora') ['#12c2e9', '#c471ed', '#f64f59', '#2ee6a6'].forEach((c, i) => {
    const x = w * (.5 + .4 * Math.sin(s / (7 + i) + i * 2)), y = h * (.5 + .4 * Math.cos(s / (9 + i) + i));
    const r = ctx.createRadialGradient(x, y, 0, x, y, Math.max(w, h) * .45);
    r.addColorStop(0, c + 'bb'); r.addColorStop(1, c + '00');
    ctx.fillStyle = r; ctx.fillRect(0, 0, w, h);
  });
  if (wall === 'ribbons') {
    ctx.fillStyle = '#b9d4f5'; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(w / 2, h * .55);
    const size = Math.min(w, h) * .55;
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      const petal = ctx.createLinearGradient(0, 0, size, 0);
      petal.addColorStop(0, '#06207a'); petal.addColorStop(1, i % 2 ? '#2f8cffcc' : '#0a4fe0cc');
      ctx.fillStyle = petal; ctx.beginPath();
      ctx.ellipse(size * .45, 0, size * (.52 + .05 * Math.sin(s / 2 + i)), size * .24, Math.sin(s / 3 + i) * .12 + .3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  if (wall === 'stars') stars.forEach(([x, y, z]) => {
    ctx.fillStyle = '#fff';
    ctx.fillRect((x * w + s * z * 14) % w, y * h, z * 2, z * 2);
  });
  if (wall === 'waves') ['#1e6fd966', '#12c2e966', '#7a5cff66'].forEach((c, i) => {
    ctx.beginPath(); ctx.moveTo(0, h);
    for (let x = 0; x <= w + 20; x += 20) ctx.lineTo(x, h * (.55 + i * .1) + Math.sin(x / 180 + s * (.6 + i * .3)) * 40);
    ctx.lineTo(w, h); ctx.fillStyle = c; ctx.fill();
  });
}
function loop(t) {
  if (t - last > 33) { paint(still.matches ? 0 : t); last = t; }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

async function goFull() {
  try {
    await document.documentElement.requestFullscreen();
    await navigator.keyboard?.lock?.(['MetaLeft', 'MetaRight', 'AltLeft', 'AltRight', 'Space', 'Escape']);
  } catch {}
}
const setGlass = v => { document.body.dataset.glass = v; store.set('glass', v); };
const setWall = v => { wall = v; store.set('live', v); };

APPS.settings.open = body => {
  const group = (label, list, set) => body.append(label, el('div', { className: 'row' },
    ...list.map(([v, name]) => el('button', { className: 'btn', textContent: name, onclick: () => set(v) }))));
  group('Glass look', [['clear', 'Glassy'], ['frost', 'Glassy blur'], ['full', 'Full blur']], setGlass);
  group('Live wallpaper', [['aurora', 'Aurora'], ['stars', 'Stars'], ['waves', 'Waves']], setWall);
  body.append(el('button', { className: 'btn', textContent: 'Fullscreen (enables Windows key)', onclick: goFull }));
};

// Spotlight
const q = el('input', { placeholder: 'Search QuadraOS', ariaLabel: 'Search' });
const list = el('ul', { role: 'listbox' });
const spot = el('div', { id: 'spot', hidden: true }, el('div', { className: 'box' }, q, list));
document.body.append(spot);
let hits = [], sel = 0;

function results(text) {
  const t = text.trim().toLowerCase();
  const all = [
    ...Object.entries(APPS).map(([id, a]) => [`${a.icon} ${a.name}`, () => openApp(id)]),
    ...Object.keys(getFiles()).map(n => [`📄 ${n}`, () => { openApp('notes'); editor(tasks.lastChild.win.querySelector('.body'), n); }]),
    ['✨ Full blur look', () => setGlass('full')],
    ['🌌 Stars wallpaper', () => setWall('stars')],
    ['⛶ Fullscreen', goFull]
  ];
  const out = all.filter(([label]) => label.toLowerCase().includes(t)).slice(0, 6);
  if (/^[\d\s.+\-*/()]+$/.test(t) && !t.includes('**')) {
    try { const v = Function('return ' + t)(); out.unshift([`🧮 = ${v}`, () => {}]); } catch {}
  }
  if (t) out.push([`🌐 Search the web: ${text}`, () => window.open('https://www.google.com/search?q=' + encodeURIComponent(text), '_blank', 'noopener')]);
  return out;
}
function draw() {
  hits = results(q.value);
  sel = Math.min(sel, Math.max(hits.length - 1, 0));
  list.replaceChildren(...hits.map(([label], i) => {
    const li = el('li', { textContent: label, role: 'option', onclick: () => run(i) });
    li.setAttribute('aria-selected', i === sel);
    return li;
  }));
}
function toggleSpot(show = spot.hidden) {
  spot.hidden = !show;
  menu.hidden = true;
  if (show) { q.value = ''; sel = 0; draw(); q.focus(); }
}
function run(i) { const hit = hits[i]; toggleSpot(false); hit?.[1](); }
q.oninput = () => { sel = 0; draw(); };
spot.onclick = e => { if (e.target === spot) toggleSpot(false); };

// Start menu
const find = el('button', { className: 'find', textContent: '🔍 Search apps and files', onclick: () => toggleSpot(true) });
menu.replaceChildren(find, ...Object.entries(APPS).map(([id, a]) =>
  el('button', { onclick: () => openApp(id) }, el('b', { textContent: a.icon }), a.name)));

let metaAlone = false;
addEventListener('keydown', e => {
  metaAlone = e.key === 'Meta';
  if (e.code === 'Space' && (e.altKey || e.ctrlKey)) { e.preventDefault(); toggleSpot(); return; }
  if (e.key === 'Escape') { toggleSpot(false); menu.hidden = true; }
  if (spot.hidden) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
    draw();
  }
  if (e.key === 'Enter') { e.preventDefault(); run(sel); }
});
addEventListener('keyup', e => {
  if (e.key === 'Meta' && metaAlone && document.fullscreenElement) { e.preventDefault(); menu.hidden = !menu.hidden; }
});
desktop.addEventListener('dblclick', e => e.target.closest('.title')?.parentElement.classList.toggle('max'));
