// Live wallpapers: four canvas scenes, your own video, or a YouTube link
const oldPaint = paint;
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

APPS.about.open = body => body.append(el('h2', { textContent: 'QuadraOS 1.8' }), 'A web desktop built with HTML, CSS and JavaScript.');
document.addEventListener('DOMContentLoaded', () => {
  $('#topbar b').textContent = 'QuadraOS 1.8';
  new MutationObserver(() => $('#glass').value = document.body.dataset.glass).observe(document.body, { attributes: true, attributeFilter: ['data-glass'] });
});
