// Wallpaper gallery with a preview picture and name for every choice
const WALLS = { cyber: 'Cyber Aurora', prism: 'Prism Matrix', horizon: 'Neon Horizon', silk: 'Liquid Silk', quadra: 'Quadra Wave', ribbons: 'Ribbons', aurora: 'Aurora', stars: 'Stars', waves: 'Waves' };
const thumbOf = name => {
  const c = el('canvas', { width: 160, height: 90 }), current = wall;
  live.width = 320; live.height = 180;
  if (scenes[name]) scenes[name](320, 180, 8);
  else { // older painters follow the window size
    wall = name; oldPaint(8000); wall = current;
  }
  c.getContext('2d').drawImage(live, 0, 0, 160, 90);
  return c;
};

APPS.wallpaper.open = body => {
  small(body, 600, 460);
  const now = el('b'), grid = el('div', { className: 'gallery' });
  const label = () => wall === 'video' ? store.get('vname', 'My video') : wall === 'youtube' ? 'YouTube video' : WALLS[wall] ?? wall;
  const card = (name, preview, on, run) => el('button', { className: on ? 'on' : '', onclick: () => { run(); draw(); toast('Wallpaper: ' + label()); } }, preview, el('span', { textContent: name }));
  const draw = () => {
    const cards = Object.entries(WALLS).map(([id, name]) => card(name, thumbOf(id), wall === id, () => setWall(id)));
    paint(performance.now());
    if (sessionVideo) cards.push(card(store.get('vname', 'My video'), el('video', { muted: true, src: URL.createObjectURL(sessionVideo) + '#t=0.5' }), wall === 'video', () => setWall('video')));
    store.get('ytlist', []).forEach(id => cards.push(card('YouTube ' + id, el('img', { src: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`, alt: 'YouTube preview' }), wall === 'youtube' && store.get('yt') === id, () => { store.set('yt', id); setWall('youtube'); })));
    grid.replaceChildren(...cards);
    now.textContent = 'Current: ' + label();
  };
  const pick = el('input', { type: 'file', accept: 'video/*', hidden: true });
  pick.onchange = async () => {
    const file = pick.files[0]; if (!file) return;
    sessionVideo = file; shown = ''; store.set('vname', file.name); setWall('video'); draw();
    try { await idb('readwrite', o => o.put(file, 'video')); } catch { toast('Video is too large to save'); }
  };
  const url = el('input', { placeholder: 'Paste a YouTube link', ariaLabel: 'YouTube link' });
  const add = () => {
    const id = videoId(url.value.trim()); if (!id) return toast('That is not a YouTube video link');
    store.set('ytlist', [...new Set([...store.get('ytlist', []), id])]); store.set('yt', id); setWall('youtube'); url.value = ''; draw();
  };
  url.onkeydown = e => { if (e.key === 'Enter') add(); };
  body.append(now, grid, el('div', { className: 'row' }, btn('Add video', () => pick.click()), url, btn('Add link', add)), pick);
  idb('readonly', o => o.get('video')).then(v => { sessionVideo ||= v; if (body.isConnected) draw(); }).catch(() => {});
  draw();
};
