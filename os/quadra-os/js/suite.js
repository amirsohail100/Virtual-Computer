APPS.paint = { name: 'Quadra Paint', icon: '', open(body) {
  small(body, 700, 450);
  let mode = 'brush', layers = [], cur, n = 0;
  const board = el('div', { className: 'board' }), list = el('div');
  const color = el('input', { type: 'color', value: '#35e0d0', ariaLabel: 'Color' });
  const size = el('input', { type: 'range', min: 1, max: 60, value: 6, ariaLabel: 'Brush size' });
  const alpha = el('input', { type: 'range', min: 5, max: 100, value: 100, ariaLabel: 'Opacity' });
  const drawList = () => list.replaceChildren(...[...layers].reverse().map(l => el('div', { className: 'layer' + (l === cur ? ' on' : '') },
    el('input', { type: 'checkbox', checked: !l.c.hidden, ariaLabel: 'Visible', onchange: () => l.c.hidden = !l.c.hidden }),
    tool(l.name, () => { cur = l; drawList(); }))));
  const add = () => {
    const c = el('canvas', { width: 800, height: 500 });
    cur = { c, name: n++ ? 'Layer ' + (n - 1) : 'Background' };
    layers.push(cur); board.append(c); drawList();
  };
  const drop = () => { if (layers.length < 2) return; cur.c.remove(); layers = layers.filter(l => l !== cur); cur = layers.at(-1); drawList(); };
  const at = e => { const r = board.getBoundingClientRect(); return [(e.clientX - r.left) * 800 / r.width, (e.clientY - r.top) * 500 / r.height]; };
  board.onpointerdown = e => {
    if (cur.c.hidden) return toast('This layer is hidden');
    const x = cur.c.getContext('2d'), [sx, sy] = at(e), before = x.getImageData(0, 0, 800, 500);
    board.setPointerCapture(e.pointerId);
    Object.assign(x, { lineWidth: +size.value, lineCap: 'round', lineJoin: 'round', strokeStyle: color.value, globalAlpha: alpha.value / 100, globalCompositeOperation: mode === 'eraser' ? 'destination-out' : 'source-over' });
    let px = sx, py = sy;
    board.onpointermove = m => {
      const [a, b] = at(m);
      if (mode === 'brush' || mode === 'eraser') { x.beginPath(); x.moveTo(px, py); x.lineTo(a, b); x.stroke(); px = a; py = b; return; }
      x.putImageData(before, 0, 0); x.beginPath();
      if (mode === 'line') { x.moveTo(sx, sy); x.lineTo(a, b); }
      else if (mode === 'rect') x.rect(sx, sy, a - sx, b - sy);
      else x.ellipse((sx + a) / 2, (sy + b) / 2, Math.abs(a - sx) / 2, Math.abs(b - sy) / 2, 0, 0, 7);
      x.stroke();
    };
    board.onpointerup = board.onpointercancel = () => board.onpointermove = null;
  };
  const tools = el('div', { className: 'toolbox' });
  [['brush', '🖌'], ['eraser', '🧽'], ['line', '╱'], ['rect', '▭'], ['oval', '◯']].forEach(([m, icon]) => {
    const b = tool(icon, () => { mode = m; [...tools.children].forEach(t => t.classList.toggle('on', t === b)); });
    b.title = m; b.classList.toggle('on', m === mode); tools.append(b);
  });
  const exportPng = () => {
    const c = el('canvas', { width: 800, height: 500 });
    layers.filter(l => !l.c.hidden).forEach(l => c.getContext('2d').drawImage(l.c, 0, 0));
    save(c.toDataURL(), `quadra-paint-${stamp()}.png`);
  };
  body.append(el('div', { className: 'bar' }, tool('Save PNG', exportPng), tool('Clear layer', () => cur.c.getContext('2d').clearRect(0, 0, 800, 500)), tool('New layer', add), tool('Delete layer', drop)),
    el('div', { className: 'split' }, tools, el('div', { className: 'stage' }, board),
      el('aside', {}, el('b', { textContent: 'Layers' }), list, el('b', { textContent: 'Color' }), color, 'Brush size', size, 'Opacity', alpha)));
  add(); add();
}};

APPS.music = { name: 'Quadra Music', icon: '', open(body) {
  small(body, 640, 440);
  const audio = el('audio'), songs = [];
  let i = 0, shuffle = false, ctx2, analyser, frame;
  const bands = [60, 230, 910, 3600, 14000], gains = bands.map(() => 0), nodes = [];
  const title = el('h3', { textContent: 'No track' }), list = el('aside', {}, el('b', { textContent: 'Library' }));
  const viz = el('canvas', { width: 300, height: 90, className: 'viz' }), seek = el('input', { type: 'range', value: 0, max: 100, ariaLabel: 'Seek' });
  const wire = () => {
    if (ctx2) return ctx2.resume();
    ctx2 = new AudioContext();
    let last = ctx2.createMediaElementSource(audio);
    bands.forEach((f, k) => { const b = ctx2.createBiquadFilter(); b.type = 'peaking'; b.frequency.value = f; b.gain.value = gains[k]; nodes[k] = b; last.connect(b); last = b; });
    analyser = ctx2.createAnalyser(); analyser.fftSize = 128; last.connect(analyser); analyser.connect(ctx2.destination);
    const g = viz.getContext('2d'), data = new Uint8Array(64);
    const draw = () => {
      analyser.getByteFrequencyData(data); g.clearRect(0, 0, 300, 90);
      data.forEach((v, k) => { g.fillStyle = `hsl(${180 + k * 1.7},80%,65%)`; g.fillRect(k * 4.7, 90 - v / 3, 3, v / 3); });
      frame = requestAnimationFrame(draw);
    };
    draw();
  };
  const play = k => {
    if (!songs.length) return toast('Add music files first');
    i = (k + songs.length) % songs.length; wire(); audio.src = songs[i].url; audio.play();
    title.textContent = songs[i].name;
  };
  const next = () => play(shuffle ? Math.floor(Math.random() * songs.length) : i + 1);
  const pick = el('input', { type: 'file', accept: 'audio/*', multiple: true, hidden: true });
  pick.onchange = () => [...pick.files].forEach(f => {
    const k = songs.push({ name: f.name.replace(/\.\w+$/, ''), url: URL.createObjectURL(f) }) - 1;
    list.append(tool('♪ ' + songs[k].name, () => play(k)));
  });
  const toggle = btn('▶', () => { if (!audio.src) return play(0); if (audio.paused) { wire(); audio.play(); } else audio.pause(); });
  audio.onplay = () => toggle.textContent = '⏸'; audio.onpause = () => toggle.textContent = '▶';
  audio.onended = next;
  audio.ontimeupdate = () => seek.value = audio.currentTime / audio.duration * 100 || 0;
  seek.oninput = () => { if (audio.duration) audio.currentTime = seek.value / 100 * audio.duration; };
  const shuf = tool('🔀', () => { shuffle = !shuffle; shuf.classList.toggle('on', shuffle); });
  const rep = tool('🔁', () => { audio.loop = !audio.loop; rep.classList.toggle('on', audio.loop); });
  const eq = el('div', { className: 'eq' }, ...bands.map((f, k) => el('label', {}, el('input', { type: 'range', min: -12, max: 12, value: 0, oninput: e => { gains[k] = +e.target.value; if (nodes[k]) nodes[k].gain.value = gains[k]; } }), f < 1000 ? f + '' : f / 1000 + 'k')));
  list.append(tool('＋ Add music', () => pick.click()), pick);
  body.append(el('div', { className: 'split' }, list, el('div', { className: 'player' },
    el('div', { className: 'row' }, el('div', { className: 'art' }), el('div', {}, title, viz)), seek,
    el('div', { className: 'row controls' }, shuf, tool('⏮', () => play(i - 1)), toggle, tool('⏭', next), rep,
      el('input', { type: 'range', min: 0, max: 1, step: .05, value: 1, ariaLabel: 'Volume', oninput: e => audio.volume = e.target.value })), eq)));
  onClose(body, () => { audio.pause(); cancelAnimationFrame(frame); ctx2?.close(); });
}};

APPS.tasks = { name: 'Task Manager', icon: '', open(body) {
  small(body, 600, 420);
  const stat = label => { const v = el('h2'), c = el('canvas', { width: 130, height: 36 }), data = []; return { box: el('div', { className: 'card' }, label, v, c), push(num, text) {
    v.textContent = text; data.push(num); if (data.length > 30) data.shift();
    const g = c.getContext('2d'), top = Math.max(...data, 1); g.clearRect(0, 0, 130, 36); g.strokeStyle = '#35e0d0'; g.beginPath();
    data.forEach((d, k) => g.lineTo(k * 4.4, 34 - d / top * 30)); g.stroke(); } }; };
  const fps = stat('UI frame rate'), mem = stat('JS memory'), disk = stat('Storage'), count = stat('Open windows'), rows = el('tbody');
  let frames = 0, raf = requestAnimationFrame(function f() { frames++; raf = requestAnimationFrame(f); });
  const update = () => {
    const wins = [...desktop.querySelectorAll('.win')], used = JSON.stringify(getFiles()).length / 1024, m = performance.memory?.usedJSHeapSize / 1048576;
    fps.push(frames, frames + ' FPS'); frames = 0;
    mem.push(m || 0, m ? m.toFixed(1) + ' MB' : 'n/a'); disk.push(used, used.toFixed(1) + ' KB'); count.push(wins.length, String(wins.length));
    rows.replaceChildren(...wins.map(w => el('tr', {}, el('td', { textContent: w.querySelector('.title span').textContent.trim() }), el('td', { textContent: w.hidden ? 'Minimized' : 'Running' }),
      el('td', {}, tool('End task', () => w.querySelector('[aria-label=Close]').click())))));
  };
  body.append(el('div', { className: 'stats' }, fps.box, mem.box, disk.box, count.box), el('div', { className: 'card scroll' }, el('b', { textContent: 'Running processes' }), el('table', {}, rows)));
  update();
  const timer = setInterval(update, 1000);
  onClose(body, () => { clearInterval(timer); cancelAnimationFrame(raf); });
}};

APPS.calendar = { name: 'Calendar & Tasks', icon: '', open(body) {
  small(body, 660, 440);
  let month = new Date(); month.setDate(1);
  const head = el('b'), grid = el('div', { className: 'month' }), todos = el('div');
  const key = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const drawMonth = () => {
    const events = store.get('events', {}), start = new Date(month); start.setDate(1 - month.getDay());
    head.textContent = month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    grid.replaceChildren(...['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => el('b', { textContent: d })), ...Array.from({ length: 42 }, (_, k) => {
      const d = new Date(start); d.setDate(start.getDate() + k);
      const list = events[key(d)] ?? [];
      return el('button', { className: (d.getMonth() !== month.getMonth() ? 'dim ' : '') + (key(d) === key(new Date()) ? 'today' : ''), title: 'Click to add an event',
        onclick: () => { const t = prompt('Event on ' + d.toDateString())?.trim(); if (t) { store.set('events', { ...events, [key(d)]: [...list, t] }); drawMonth(); } } },
        String(d.getDate()), ...list.map((t, n) => el('small', { textContent: t, title: 'Click to delete', onclick: e => {
          e.stopPropagation();
          if (confirm(`Delete event "${t}"?`)) { store.set('events', { ...events, [key(d)]: list.filter((_, j) => j !== n) }); drawMonth(); }
        } })));
    }));
  };
  const edit = fn => { const all = store.get('todos', []); fn(all); store.set('todos', all); drawTodos(); };
  const drawTodos = () => todos.replaceChildren(...store.get('todos', []).map((t, k) => el('div', { className: 'todo' },
    el('input', { type: 'checkbox', checked: t.done, ariaLabel: t.text, onchange: () => edit(a => a[k].done = !a[k].done) }),
    el('span', { textContent: t.text, className: t.done ? 'done' : '' }), tool('✕', () => edit(a => a.splice(k, 1))))));
  const input = el('input', { placeholder: 'Add task, press Enter', ariaLabel: 'New task' });
  input.onkeydown = e => { if (e.key === 'Enter' && input.value.trim()) { edit(a => a.push({ text: input.value.trim(), done: false })); input.value = ''; } };
  const move = n => { month.setMonth(month.getMonth() + n); drawMonth(); };
  body.append(el('div', { className: 'split' }, el('div', { className: 'cal-main' }, el('div', { className: 'bar' }, tool('‹', () => move(-1)), head, tool('›', () => move(1))), grid),
    el('aside', {}, el('b', { textContent: 'To-Do & Tasks' }), todos, input)));
  drawMonth(); drawTodos();
}};
