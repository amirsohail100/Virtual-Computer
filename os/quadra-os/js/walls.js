// Live wallpapers: four canvas scenes, your own video, or a YouTube link
const oldPaint = paint;
const rnd = i => (Math.sin(i * 127.1) * 43758.5453) % 1;
const sky = (w, h, stops) => { const g = ctx.createLinearGradient(0, 0, w * .4, h); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); };
const dust = (w, h, s) => { for (let i = 0; i < 120; i++) { ctx.globalAlpha = .25 + .5 * Math.abs(Math.sin(s / 2 + i)); ctx.fillStyle = '#fff'; ctx.fillRect(Math.abs(rnd(i)) * w, Math.abs(rnd(i + 300)) * h, 1.5, 1.5); } ctx.globalAlpha = 1; };
const wavePath = (w, y, amp, len, phase) => { for (let x = 0; x <= w + 12; x += 12) ctx.lineTo(x, y + Math.sin(x / len + phase) * amp + Math.sin(x / (len * .43) - phase * .7) * amp * .35); };
const poly = (pts, fill, stroke) => { ctx.beginPath(); pts.forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); } };

const scenes = {
  cyber(w, h, s) {
    sky(w, h, ['#070b24', '#141052', '#1b0b36']); dust(w, h, s);
    ctx.globalCompositeOperation = 'lighter';
    ['#19e6c8', '#3aa8ff', '#8a5cff', '#d05cff'].forEach((c, k) => {
      for (let j = 0; j < 14; j++) {
        ctx.beginPath(); wavePath(w, h * (.42 + k * .07) + j * 4, h * .11, w / (7 + k), s * (.35 + k * .08) + k * 2 + j * .05);
        ctx.strokeStyle = c + (j % 7 ? '1c' : '66'); ctx.lineWidth = j % 7 ? 9 : 1.5; ctx.stroke();
      }
    });
    ctx.globalCompositeOperation = 'source-over';
  },
  prism(w, h, s) {
    sky(w, h, ['#18243d', '#2b3563', '#131a30']);
    const u = Math.min(w, h) / 10;
    ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = u * .12;
    [['#7ee8ff', -.55], ['#ffb6f0', .55], ['#ffd68a', -.3]].forEach(([c, a], k) => {
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(a);
      const g = ctx.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, c + '00'); g.addColorStop(.5 + .2 * Math.sin(s / 3 + k), c + 'cc'); g.addColorStop(1, c + '00');
      ctx.strokeStyle = g; ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(w, 0); ctx.stroke(); ctx.restore();
    });
    ctx.globalCompositeOperation = 'source-over'; ctx.lineWidth = 1.5;
    const cube = (cx, cy, r, p) => {
      const y = cy + Math.sin(s * .7 + p) * u * .15, a = r * .87, b = r / 2, edge = '#dff4ffaa';
      poly([[cx, y - r], [cx + a, y - b], [cx, y], [cx - a, y - b]], '#cfe9ff4d', edge);
      poly([[cx - a, y - b], [cx, y], [cx, y + r], [cx - a, y + b]], '#7fb6ff33', edge);
      poly([[cx + a, y - b], [cx, y], [cx, y + r], [cx + a, y + b]], '#e3a6ff38', edge);
    };
    [[.22, .3], [.33, .42], [.68, .34], [.79, .52]].forEach(([x, y], i) => poly([[x * w, y * h - u * 1.6], [x * w + u * 1.5, y * h - u * .8], [x * w + u * 1.5, y * h + u * 1.4], [x * w, y * h + u * .6]], `hsla(${200 + i * 30},90%,75%,.16)`, '#ffffff66'));
    cube(w * .5, h * .5, u * 1.7, 0);
    [[.3, .66, .7], [.7, .68, .6], [.86, .34, .5], [.14, .52, .4], [.62, .18, .3]].forEach(([x, y, r], i) => cube(x * w, y * h, r * u, i + 1));
  },
  horizon(w, h, s) {
    sky(w, h, ['#0a0a26', '#2a1458', '#120a2c']); dust(w, h * .5, s);
    const hz = h * .62, ring = ctx.createLinearGradient(w * .35, 0, w * .65, 0);
    ring.addColorStop(0, '#5ff4ff'); ring.addColorStop(1, '#ff5ce1');
    ctx.strokeStyle = ring; ctx.lineWidth = 5; ctx.shadowColor = '#8fd8ff'; ctx.shadowBlur = 30 + 10 * Math.sin(s);
    ctx.beginPath(); ctx.arc(w / 2, hz, h * .36, Math.PI, 0); ctx.stroke(); ctx.shadowBlur = 0; ctx.lineWidth = 1;
    [[.02, .3, .2], [.17, .2, .14], [.3, .13, .1], [.7, .14, .1], [.83, .22, .15], [.98, .32, .2]].forEach(([x, up, half]) => {
      const top = [x * w, hz - up * h];
      poly([[(x - half) * w, hz], [(x - half * .55) * w, hz - up * h * .62], [(x - half * .38) * w, hz - up * h * .45], top, [x * w + half * w * .15, hz]], '#4b3f8f', '#7fe9ff88');
      poly([top, [(x + half * .3) * w, hz - up * h * .55], [(x + half * .55) * w, hz - up * h * .68], [(x + half) * w, hz], [x * w + half * w * .15, hz]], '#2b1c5c', '#ff6bd688');
    });
    ctx.fillStyle = '#0d0822'; ctx.fillRect(0, hz, w, h - hz);
    ctx.strokeStyle = '#7b5cff55';
    for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(w / 2 + i * w * .02, hz); ctx.lineTo(w / 2 + i * w * .16, h); ctx.stroke(); }
    for (let i = 0; i < 10; i++) { const y = hz + (h - hz) * (((i + s * .5) % 10) / 10) ** 2; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ['#3fe8ff', '#d65cff'].forEach((c, k) => {
      ctx.beginPath();
      for (let t = 0; t <= 1.01; t += .04) ctx.lineTo(w / 2 + Math.sin(t * 8 + k * .5) * w * .09 * t + (k ? 1 : -1) * t * w * .035, hz + t * (h - hz));
      ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.setLineDash([40, 8]); ctx.lineDashOffset = -s * 30; ctx.stroke(); ctx.setLineDash([]);
    });
  },
  silk(w, h, s) {
    sky(w, h, ['#173b52', '#5d5480', '#c9a3bd']);
    for (let k = 0; k < 4; k++) {
      const y = h * (.36 + k * .09), g = ctx.createLinearGradient(0, y - h * .1, w, y + h * .22);
      ['#1d5f73', '#8fd6d8', '#5b4d9e', '#f3c7e4', '#3a5590', '#9fe0e0', '#8a6cc0', '#f7d0e0'].forEach((c, i) => g.addColorStop(i / 7, c));
      ctx.beginPath(); wavePath(w, y, h * .09, w / 8, s * .4 + k * .9);
      for (let x = w + 12; x >= 0; x -= 12) ctx.lineTo(x, y + h * .13 + Math.sin(x / (w / 7) + s * .4 + k * 1.7) * h * .1);
      ctx.fillStyle = g; ctx.globalAlpha = .9; ctx.shadowColor = '#0008'; ctx.shadowBlur = 24; ctx.fill(); ctx.shadowBlur = 0;
      ctx.beginPath(); wavePath(w, y + 3, h * .09, w / 8, s * .4 + k * .9); ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
    }
  }
};

// Own video is kept in IndexedDB so it survives a reload
const idb = (mode, run) => new Promise((ok, fail) => {
  const open = indexedDB.open('quadra', 1);
  open.onupgradeneeded = () => open.result.createObjectStore('wall');
  open.onerror = () => fail(open.error);
  open.onsuccess = () => { const tx = open.result.transaction('wall', mode), req = run(tx.objectStore('wall')); tx.oncomplete = () => ok(req.result); tx.onerror = tx.onabort = () => fail(tx.error); };
});
let shown = '', layer, sessionVideo;
async function sync() {
  const key = wall === 'youtube' ? 'youtube:' + store.get('yt') : wall;
  if (key === shown) return;
  shown = key; layer?.remove(); layer = null;
  if (wall === 'youtube') {
    const id = store.get('yt');
    layer = el('iframe', { className: 'wallmedia yt', title: 'Wallpaper', tabIndex: -1, allow: 'autoplay; encrypted-media', referrerPolicy: 'strict-origin-when-cross-origin', src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&playsinline=1` });
  } else if (wall === 'video') {
    const blob = sessionVideo || await idb('readonly', o => o.get('video')).catch(() => null);
    if (!blob || shown !== 'video') return;
    layer = el('video', { className: 'wallmedia', muted: true, loop: true, autoplay: true, playsInline: true, src: URL.createObjectURL(blob) });
  }
  if (layer) live.after(layer);
}
paint = t => {
  sync();
  if (wall === 'video' || wall === 'youtube') { if (layer) return; return scenes.cyber(live.width, live.height, t / 1000); }
  if (!scenes[wall]) return oldPaint(t);
  const scale = Math.min(1, 1280 / innerWidth), w = Math.round(innerWidth * scale), h = Math.round(innerHeight * scale);
  if (live.width !== w || live.height !== h) { live.width = w; live.height = h; }
  scenes[wall](w, h, t / 1000);
};

const NAMES = { cyber: 'Cyber Aurora', prism: 'Prism Matrix', horizon: 'Neon Horizon', silk: 'Liquid Silk' };
APPS.wallpaper.open = body => {
  small(body, 520, 420);
  const pick = el('input', { type: 'file', accept: 'video/*', hidden: true });
  pick.onchange = async () => {
    const file = pick.files[0]; if (!file) return;
    sessionVideo = file; shown = ''; setWall('video');
    try { await idb('readwrite', o => o.put(file, 'video')); toast('Video wallpaper saved'); }
    catch { toast('Video is playing, but it is too large to save'); }
  };
  const url = el('input', { placeholder: 'Paste a YouTube link', ariaLabel: 'YouTube link' });
  const apply = () => { const id = videoId(url.value.trim()); if (!id) return toast('That is not a YouTube video link'); store.set('yt', id); setWall('youtube'); };
  url.onkeydown = e => { if (e.key === 'Enter') apply(); };
  body.append(el('b', { textContent: 'Built-in live wallpapers' }),
    el('div', { className: 'walls' }, ...Object.entries(NAMES).map(([id, name]) => el('button', { className: 'w-' + id, textContent: name, onclick: () => setWall(id) }))),
    el('div', { className: 'chips' }, ...['quadra', 'ribbons', 'aurora', 'stars', 'waves'].map(v => el('button', { textContent: v[0].toUpperCase() + v.slice(1), onclick: () => setWall(v) }))),
    el('b', { textContent: 'Your own' }), btn('Choose video file', () => pick.click()), pick,
    el('div', { className: 'row' }, url, btn('Apply', apply)),
    el('small', { textContent: 'YouTube needs a local server such as Live Server, and some videos do not allow embedding.' }));
};
if (!store.get('walls')) { setWall('cyber'); store.set('walls', 1); }

APPS.about.open = body => body.append(el('h2', { textContent: 'QuadraOS 1.5' }), 'A web desktop built with HTML, CSS and JavaScript.');
document.addEventListener('DOMContentLoaded', () => {
  $('#topbar b').textContent = 'QuadraOS 1.5';
  new MutationObserver(() => $('#glass').value = document.body.dataset.glass).observe(document.body, { attributes: true, attributeFilter: ['data-glass'] });
});
