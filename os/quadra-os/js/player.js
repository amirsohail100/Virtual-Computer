// Video player with a sorted playlist, format and size
const openYouTube = APPS.video.open;
APPS.video = { name: 'Media Player', icon: '', open(body) {
  small(body, 700, 450);
  const clips = [], video = el('video', { controls: true, playsInline: true }), list = el('aside', { className: 'playlist' }), info = el('small', { textContent: 'Add video files to start' });
  let now = null, order = 'name';
  const size = n => (n / 1048576).toFixed(2) + ' MB';
  const format = c => c.name.split('.').pop().toUpperCase();
  const sorted = () => [...clips].sort((a, b) => order === 'size' ? a.size - b.size : order === 'format' ? format(a).localeCompare(format(b)) : a.name.localeCompare(b.name, undefined, { numeric: true }));
  const draw = () => list.replaceChildren(...sorted().map((c, i) => el('button', { className: c === now ? 'on' : '', onclick: () => play(c) }, el('b', { textContent: `${i + 1}. ${c.name}` }), el('small', { textContent: `${format(c)} · ${size(c.size)}` }))));
  const play = c => { now = c; video.src = c.url; video.play().catch(() => {}); draw(); };
  const step = n => { const s = sorted(); if (s.length) play(s[(s.indexOf(now) + n + s.length) % s.length]); };
  video.onloadedmetadata = () => info.textContent = `${now.name} · ${format(now)} · ${video.videoWidth}×${video.videoHeight} · ${size(now.size)}`;
  video.onerror = () => info.textContent = 'This browser cannot play that format. Try MP4 or WebM.';
  video.onended = () => step(1);
  const pick = el('input', { type: 'file', accept: 'video/*,.mkv', multiple: true, hidden: true });
  pick.onchange = () => { [...pick.files].forEach(f => clips.push({ name: f.name, size: f.size, url: URL.createObjectURL(f) })); pick.value = ''; draw(); if (!now && clips.length) play(sorted()[0]); };
  const sort = el('select', { ariaLabel: 'Sort by' }, ...['name', 'size', 'format'].map(v => el('option', { value: v, textContent: 'Sort: ' + v })));
  sort.onchange = () => { order = sort.value; draw(); };
  body.append(el('div', { className: 'bar' }, tool('＋ Add videos', () => pick.click()), tool('⏮', () => step(-1)), tool('⏭', () => step(1)), tool('Fit / Fill', () => video.classList.toggle('fill')), sort,
    tool('YouTube', () => { body.replaceChildren(); body.dataset.video = 1; openYouTube(body); }), pick),
    el('div', { className: 'split' }, el('div', { className: 'stage screen16' }, video), list), info);
  onClose(body, () => { video.pause(); clips.forEach(c => URL.revokeObjectURL(c.url)); });
}};
