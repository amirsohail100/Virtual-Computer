const shots = []; // photos for this session
const toast = text => { const t = el('div', { className: 'toast', textContent: text }); document.body.append(t); setTimeout(() => t.remove(), 4000); };
const onClose = (body, fn) => { const o = new MutationObserver(() => { if (!body.isConnected) { o.disconnect(); fn(); } }); o.observe(desktop, { childList: true }); };
const save = (href, download) => el('a', { href, download }).click();
const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
const small = (body, w = 600, h = 420) => {
  const win = body.closest('.win');
  Object.assign(win.style, { width: `min(${w}px,96vw)`, height: `min(${h}px,80%)` });
  win.style.left = Math.max(0, Math.min(win.offsetLeft, innerWidth - win.offsetWidth - 8)) + 'px';
  body.classList.add('media');
};
const tool = (label, fn) => btn(label, fn, 'tool');

APPS.photos = { name: 'Quadra Photos', icon: '', open(body) {
  small(body);
  let i = 0, zoom = 1, turn = 0, timer;
  const img = el('img', { alt: '' }), stage = el('div', { className: 'stage' }), side = el('aside'), strip = el('div', { className: 'strip' });
  const look = () => img.style.transform = `scale(${zoom}) rotate(${turn}deg)`;
  const show = n => {
    if (!shots.length) { stage.replaceChildren('No photos yet. Add some or use Camera.'); side.replaceChildren(); strip.replaceChildren(); return; }
    i = (n + shots.length) % shots.length; zoom = 1; turn = 0;
    const p = shots[i];
    img.src = p.url; img.alt = p.name; look(); stage.replaceChildren(img);
    img.onload = () => side.replaceChildren(el('b', { textContent: 'Info' }), el('p', { textContent: p.name }), el('p', { textContent: `${img.naturalWidth} × ${img.naturalHeight}` }), el('p', { textContent: `${(p.size / 1024).toFixed(0)} KB` }), el('p', { textContent: p.fav ? '★ Favorite' : '' }));
    strip.replaceChildren(...shots.map((s, k) => el('button', { className: k === i ? 'on' : '', onclick: () => show(k) }, el('img', { src: s.url, alt: s.name }))));
  };
  const pick = el('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true });
  pick.onchange = () => { [...pick.files].forEach(f => shots.push({ name: f.name, size: f.size, url: URL.createObjectURL(f) })); show(shots.length - 1); };
  body.append(el('div', { className: 'bar' }, tool('＋ Add', () => pick.click()), tool('−', () => { zoom /= 1.25; look(); }), tool('＋', () => { zoom *= 1.25; look(); }),
    tool('⟳ Rotate', () => { turn += 90; look(); }), tool('▶ Slideshow', () => { if (timer) { clearInterval(timer); timer = 0; } else timer = setInterval(() => show(i + 1), 2500); }),
    tool('★', () => { if (shots[i]) { shots[i].fav = !shots[i].fav; show(i); } }), tool('🗑', () => { shots.splice(i, 1); show(i); }), pick),
    el('div', { className: 'split' }, tool('‹', () => show(i - 1)), stage, tool('›', () => show(i + 1)), side), strip);
  onClose(body, () => clearInterval(timer));
  show(shots.length - 1);
}};

APPS.camera = { name: 'Quadra Camera', icon: '', open(body) {
  small(body);
  let stream, rec;
  const video = el('video', { autoplay: true, muted: true, playsInline: true });
  const filter = el('select', { ariaLabel: 'Filter' }, ...[['none', 'No filter'], ['grayscale(1)', 'Mono'], ['sepia(.8)', 'Sepia'], ['saturate(1.8)', 'Vivid']].map(([value, textContent]) => el('option', { value, textContent })));
  filter.onchange = () => video.style.filter = filter.value;
  const shoot = btn('📷 Photo', () => {
    if (!video.videoWidth) return toast('Camera is not ready');
    const c = el('canvas', { width: video.videoWidth, height: video.videoHeight }), x = c.getContext('2d');
    x.filter = filter.value; x.drawImage(video, 0, 0);
    const url = c.toDataURL('image/jpeg', .92);
    shots.push({ name: `IMG_${stamp()}.jpg`, size: url.length * .75, url });
    toast('Saved to Quadra Photos');
  });
  const film = btn('● Record', () => {
    if (!stream) return toast('Camera is not ready');
    if (rec?.state === 'recording') return rec.stop();
    const parts = []; rec = new MediaRecorder(stream);
    rec.ondataavailable = e => parts.push(e.data);
    rec.onstop = () => { film.textContent = '● Record'; save(URL.createObjectURL(new Blob(parts, { type: rec.mimeType })), `VID_${stamp()}.webm`); };
    rec.start(); film.textContent = '■ Stop';
  });
  body.append(el('div', { className: 'split' }, el('div', { className: 'stage thirds' }, video),
    el('aside', {}, shoot, film, filter, btn('Gallery', () => openApp('photos')))));
  navigator.mediaDevices?.getUserMedia({ video: true, audio: true }).then(s => {
    if (!body.isConnected) return s.getTracks().forEach(t => t.stop());
    stream = video.srcObject = s;
  }).catch(() => toast('Camera access was not allowed or no camera found'));
  onClose(body, () => stream?.getTracks().forEach(t => t.stop()));
}};

APPS.recorder = { name: 'Sound Recorder', icon: '', open(body) {
  small(body);
  let rec, audio, frame;
  const wave = el('canvas', { width: 420, height: 130, className: 'wave' }), x = wave.getContext('2d');
  const time = el('h2', { textContent: '00:00' }), list = el('aside', {}, el('b', { textContent: 'Recordings' }));
  const stop = () => { if (rec?.state !== 'inactive') rec?.stop(); };
  const start = btn('● Record', async () => {
    if (rec && rec.state !== 'inactive') return stop();
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return toast('Microphone access was not allowed'); }
    if (!body.isConnected) return stream.getTracks().forEach(t => t.stop());
    audio = new AudioContext();
    const node = audio.createAnalyser(); node.fftSize = 256; audio.createMediaStreamSource(stream).connect(node);
    const data = new Uint8Array(node.frequencyBinCount), from = Date.now(), parts = [];
    const draw = () => {
      node.getByteTimeDomainData(data); x.clearRect(0, 0, 420, 130);
      data.forEach((v, k) => { const h = Math.abs(v - 128) * 1.6 + 2; x.fillStyle = `hsl(${175 + k},80%,65%)`; x.fillRect(k * 3.3, 65 - h / 2, 2, h); });
      time.textContent = new Date(Date.now() - from).toISOString().slice(14, 19);
      frame = requestAnimationFrame(draw);
    };
    rec = new MediaRecorder(stream);
    rec.ondataavailable = e => parts.push(e.data);
    rec.onstop = () => {
      cancelAnimationFrame(frame); audio.close(); stream.getTracks().forEach(t => t.stop()); start.textContent = '● Record';
      const url = URL.createObjectURL(new Blob(parts, { type: rec.mimeType })), name = `Recording_${stamp()}`;
      list.append(el('div', { className: 'card' }, name, el('audio', { controls: true, src: url }), btn('Download', () => save(url, name + '.webm'))));
    };
    rec.start(); draw(); start.textContent = '■ Stop';
  });
  body.append(el('div', { className: 'split' }, el('div', { className: 'stage col' }, wave, time, start), list));
  onClose(body, stop);
}};

const beep = () => { try { const a = new AudioContext(), o = a.createOscillator(); o.connect(a.destination); o.frequency.value = 880; o.start(); o.stop(a.currentTime + .8); o.onended = () => a.close(); } catch {} };
let rang = '';
setInterval(() => {
  const now = new Date().toTimeString().slice(0, 5);
  if (now !== rang && store.get('alarms', []).some(a => a.on && a.at === now)) { rang = now; beep(); toast('⏰ Alarm ' + now); }
}, 1000);

APPS.clock = { name: 'Quadra Clock', icon: '', open(body) {
  small(body, 540, 440);
  const hands = el('div', { className: 'dial' }, ...[12, 3, 6, 9].map((n, k) => el('span', { textContent: n, className: 'n' + k })), el('i', { className: 'h' }), el('i', { className: 'm' }), el('i', { className: 's' }));
  const cities = [['New York', 'America/New_York'], ['London', 'Europe/London'], ['Tokyo', 'Asia/Tokyo'], ['Patna', 'Asia/Kolkata']].map(([n, z]) => [el('div', { className: 'card' }), n, z]);
  const world = el('div', {}, hands, el('div', { className: 'cities' }, ...cities.map(c => c[0])));
  const alarmList = el('div'), at = el('input', { type: 'time', ariaLabel: 'Alarm time' });
  const drawAlarms = () => alarmList.replaceChildren(...store.get('alarms', []).map((a, k) => {
    const edit = fn => { const all = store.get('alarms', []); fn(all); store.set('alarms', all); drawAlarms(); };
    return el('div', { className: 'row card' }, el('input', { type: 'checkbox', checked: a.on, ariaLabel: 'On', onchange: () => edit(l => l[k].on = !l[k].on) }), el('h3', { textContent: a.at }), tool('🗑', () => edit(l => l.splice(k, 1))));
  }));
  const alarm = el('div', {}, el('div', { className: 'row' }, at, btn('Add alarm', () => { if (at.value) { store.set('alarms', [...store.get('alarms', []), { at: at.value, on: true }]); drawAlarms(); } })), alarmList);
  let run = 0, held = 0, end = 0, total = 0;
  const elapsed = () => held + (run ? Date.now() - run : 0), read = el('h1'), laps = el('ol');
  const watch = el('div', {}, read, el('div', { className: 'row' }, btn('Start / Pause', () => { if (run) { held = elapsed(); run = 0; } else run = Date.now(); }), btn('Lap', () => laps.append(el('li', { textContent: read.textContent }))), btn('Reset', () => { run = held = 0; laps.replaceChildren(); })), laps);
  const mins = el('input', { type: 'number', min: 1, max: 999, value: 15, ariaLabel: 'Minutes' }), ring = el('div', { className: 'ring' });
  const timerView = el('div', {}, ring, el('div', { className: 'row' }, mins, btn('Start', () => { total = Math.max(1, +mins.value || 1) * 60000; end = Date.now() + total; }), btn('Cancel', () => end = total = 0)));
  const views = { World: world, Alarm: alarm, Stopwatch: watch, Timer: timerView };
  const pane = el('div', { className: 'pane' }, world);
  body.append(el('div', { className: 'bar' }, ...Object.entries(views).map(([n, v]) => tool(n, () => pane.replaceChildren(v)))), pane);
  drawAlarms();
  const tick = setInterval(() => {
    const d = new Date(), turn = (c, deg) => hands.querySelector(c).style.rotate = deg + 'deg';
    turn('.h', d.getHours() * 30 + d.getMinutes() / 2); turn('.m', d.getMinutes() * 6); turn('.s', d.getSeconds() * 6);
    cities.forEach(([node, n, z]) => node.textContent = `${n}\n${d.toLocaleTimeString('en-IN', { timeZone: z, hour: '2-digit', minute: '2-digit' })}`);
    read.textContent = new Date(elapsed()).toISOString().slice(11, 22);
    const left = end ? Math.max(0, end - Date.now()) : 0;
    ring.style.setProperty('--p', total ? left / total * 100 : 0);
    ring.textContent = new Date(left + (left ? 999 : 0)).toISOString().slice(11, 19);
    if (end && !left) { end = 0; beep(); toast('⏳ Timer finished'); }
  }, 100);
  onClose(body, () => clearInterval(tick));
}};
