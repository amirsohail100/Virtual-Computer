APPS.calc = { name: 'Calculator', icon: '', open(body) {
  small(body, 520, 470);
  let ex = '', mode = 'Scientific';
  const small1 = el('small'), out = el('output', { textContent: '0' }), history = el('aside', {}, el('b', { textContent: 'History:' }));
  const view = el('div', { className: 'page' });
  const solve = () => {
    let js = ex.replaceAll('×', '*').replaceAll('÷', '/').replaceAll('−', '-').replaceAll('^', '**').replaceAll('√', 'sqrt').replaceAll('π', 'PI').replace(/\be\b/g, 'E');
    js += ')'.repeat(Math.max(0, js.split('(').length - js.split(')').length));
    const deg = f => v => f(v * Math.PI / 180);
    try {
      const v = Function('sin', 'cos', 'tan', 'log', 'ln', 'sqrt', 'PI', 'E', 'return ' + js)(deg(Math.sin), deg(Math.cos), deg(Math.tan), Math.log10, Math.log, Math.sqrt, Math.PI, Math.E);
      return Number.isFinite(v) ? String(+v.toPrecision(12)) : 'Error';
    } catch { return 'Error'; }
  };
  const press = k => {
    if (ex === 'Error') ex = '';
    if (k === 'C') { ex = ''; small1.textContent = ''; }
    else if (k === 'CE') ex = ex.replace(/[\d.]+$/, '');
    else if (k === '⌫') ex = ex.slice(0, -1);
    else if (k === '=') { if (!ex) return; const r = solve(); small1.textContent = ex + ' ='; history.append(el('div', { textContent: `${ex} = ${r}` })); ex = r.replace('-', '−'); }
    else ex += ['sin', 'cos', 'tan', 'log', 'ln', '√'].includes(k) ? k + '(' : k;
    out.textContent = ex || '0';
  };
  const layouts = { Standard: 'C CE ⌫ ÷ 7 8 9 × 4 5 6 − 1 2 3 + ( 0 . =', Scientific: 'sin cos tan C CE ⌫ log ln 7 8 9 ÷ √ ^ 4 5 6 × π e 1 2 3 + ( ) 0 − . =' };
  const convert = () => {
    const units = { 'km → miles': v => v * .621371, 'kg → pounds': v => v * 2.20462, '°C → °F': v => v * 9 / 5 + 32, 'GB → MB': v => v * 1024, 'm → feet': v => v * 3.28084 };
    const pick = el('select', { ariaLabel: 'Conversion' }, ...Object.keys(units).map(u => el('option', { textContent: u }))), num = el('input', { type: 'number', value: 1, ariaLabel: 'Value' }), res = el('h2');
    const calc = () => res.textContent = +units[pick.value](+num.value).toFixed(4);
    pick.onchange = num.oninput = calc; calc();
    return [pick, num, res];
  };
  const show = () => {
    if (mode === 'Converter') return view.replaceChildren(...convert());
    view.replaceChildren(el('div', { className: 'lcd' }, small1, out), el('div', { className: 'keys6' + (mode === 'Standard' ? ' std' : '') },
      ...layouts[mode].split(' ').map(k => el('button', { textContent: k, className: k === '=' ? 'eq' : '÷×−+'.includes(k) ? 'op' : '', onclick: () => press(k) }))));
  };
  const tabs = el('div', { className: 'bar tabs' }, ...['Standard', 'Scientific', 'Converter'].map(m => {
    const b = tool(m, () => { mode = m; [...tabs.children].forEach(t => t.classList.toggle('on', t === b)); show(); });
    b.classList.toggle('on', m === mode); return b;
  }));
  body.tabIndex = 0;
  body.onkeydown = e => {
    if (e.target.matches('input, select')) return;
    const k = { Enter: '=', Backspace: '⌫', Delete: 'C', '*': '×', '/': '÷', '-': '−' }[e.key] ?? e.key;
    if (/^[\d.()+^=×÷−⌫C]$/.test(k)) { e.preventDefault(); press(k); }
  };
  body.append(tabs, el('div', { className: 'split' }, view, history));
  show(); body.focus();
}};

const tune = store.get('tune', {});
const applyTune = () => Object.entries(tune).forEach(([k, v]) => document.body.style.setProperty(k, v));
applyTune();
new MutationObserver(() => { ['--a', '--blur', '--sat'].forEach(k => { delete tune[k]; document.body.style.removeProperty(k); }); store.set('tune', tune); }).observe(document.body, { attributes: true, attributeFilter: ['data-glass'] });

APPS.settings.open = body => {
  small(body, 680, 460);
  const page = el('div', { className: 'page' });
  const card = (t, ...k) => el('section', { className: 'card' }, el('b', { textContent: t }), ...k);
  const slider = (label, key, min, max, def, unit) => {
    const now = parseFloat(tune[key] ?? def), num = el('span', { textContent: now });
    return el('label', { className: 'slide' }, label, el('input', { type: 'range', min, max, step: unit ? 1 : .05, value: now, oninput: e => { tune[key] = e.target.value + unit; num.textContent = e.target.value; applyTune(); store.set('tune', tune); } }), num);
  };
  const papers = [['cyber', 'Cyber', '#141052,#19e6c8'], ['prism', 'Prism', '#18243d,#e3a6ff'], ['horizon', 'Horizon', '#2a1458,#ff5ce1'], ['silk', 'Silk', '#1d5f73,#f3c7e4'], ['quadra', 'Quadra', '#153a52,#3fe0d8'], ['ribbons', 'Ribbons', '#b9d4f5,#0a4fe0'], ['aurora', 'Aurora', '#12c2e9,#c471ed'], ['stars', 'Stars', '#0b1d3a,#190b30'], ['waves', 'Waves', '#1e6fd9,#7a5cff']];
  const pages = {
    'Appearance': () => {
      const thumbs = el('div', { className: 'thumbs' }, ...papers.map(([id, n, c]) => el('button', { textContent: n, className: wall === id ? 'on' : '', style: `background:linear-gradient(135deg,${c})`, onclick: e => { setWall(id); [...thumbs.children].forEach(t => t.classList.toggle('on', t === e.target)); } })));
      return [card('Wallpaper', thumbs, btn('Use your own video or YouTube', () => openApp('wallpaper'))),
        card('Glassmorphism & Transparency', slider('Blur strength', '--blur', 0, 80, 40, 'px'), slider('Opacity', '--a', .2, .9, .5, ''), slider('Color boost', '--sat', 100, 250, 190, '%'),
          el('div', { className: 'chips' }, ...['#0a6cff', '#35b8d0', '#8b5cf6', '#e0447c', '#16a36a'].map(c => el('button', { className: 'dot', style: '--c:' + c, ariaLabel: 'Accent ' + c, onclick: () => setAccent(c) })))),
        card('Glass mode', el('div', { className: 'chips' }, ...[['Standard', 'frost'], ['Ultra Glass', 'clear'], ['Performance', 'full']].map(([n, m]) => el('button', { textContent: n, onclick: () => { setGlass(m); if (n === 'Performance') { tune['--blur'] = '0px'; setTimeout(() => { applyTune(); store.set('tune', tune); }); } } }))))];
    },
    'System': () => [card('This device', `QuadraOS 1.4 | ${navigator.hardwareConcurrency} CPU threads | ${screen.width}×${screen.height}`), card('Display', btn('Fullscreen', goFull), btn('Lock screen', () => lock.classList.remove('gone')))],
    'Storage': () => { const u = JSON.stringify(localStorage).length / 1024; return [card('Browser storage', el('progress', { max: 5120, value: u }), u.toFixed(1) + ' KB of about 5 MB used')]; },
    'Apps': () => [card('Installed apps', ...Object.entries(APPS).map(([id, a]) => tool(a.name, () => openApp(id))))]
  };
  const show = n => page.replaceChildren(el('h3', { textContent: n }), ...pages[n]());
  body.append(el('div', { className: 'split' }, el('aside', { className: 'nav' }, ...Object.keys(pages).map(n => tool(n, () => show(n)))), page));
  show('Appearance');
};

APPS.sql = { name: 'Quadra SQL Studio', icon: '', open(body) {
  small(body, 700, 450);
  let db;
  const tree = el('aside', { className: 'nav' }, el('b', { textContent: 'Tables' }));
  const query = el('textarea', { className: 'sql', ariaLabel: 'SQL query', spellcheck: false, value: 'SELECT u.id, u.username, COUNT(o.id) AS total_orders\nFROM users u LEFT JOIN orders o ON u.id = o.user_id\nGROUP BY u.id ORDER BY total_orders DESC;' });
  const status = el('small', { textContent: 'Loading SQL engine…' }), table = el('table');
  let last = '';
  const run = () => {
    if (!db) return toast('SQL engine is not ready');
    try {
      const res = db.exec(query.value).at(-1);
      const rows = res ? [res.columns, ...res.values] : [];
      table.replaceChildren(...rows.map((r, i) => el('tr', {}, ...r.map(v => el(i ? 'td' : 'th', { textContent: v ?? 'NULL' })))));
      last = rows.map(r => r.map(v => `"${String(v ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');
      status.textContent = res ? `${res.values.length} rows` : 'Query finished';
    } catch (e) { status.textContent = e.message; }
  };
  body.append(el('div', { className: 'split' }, tree, el('div', { className: 'page' }, query,
    el('div', { className: 'row' }, btn('▶ Run Query', run, 'btn run'), tool('Export CSV', () => last && save('data:text/csv,' + encodeURIComponent(last), 'result.csv')), status),
    el('div', { className: 'card scroll' }, table))));
  const cdn = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/';
  const start = async () => {
    try {
      const SQL = await initSqlJs({ locateFile: f => cdn + f });
      db = new SQL.Database();
      db.run("CREATE TABLE users(id INTEGER PRIMARY KEY, username TEXT); CREATE TABLE orders(id INTEGER PRIMARY KEY, user_id INT); INSERT INTO users(username) VALUES('john'),('priya'),('thomas'); INSERT INTO orders(user_id) VALUES(1),(2),(2),(3),(3),(3);");
      ['users', 'orders'].forEach(t => tree.append(tool('▦ ' + t, () => { query.value = `SELECT * FROM ${t};`; run(); })));
      status.textContent = 'Connected (in-memory sample database)';
    } catch { status.textContent = 'Could not load SQL engine'; }
  };
  if (window.initSqlJs) start();
  else document.head.append(el('script', { src: cdn + 'sql-wasm.js', onload: start, onerror: () => status.textContent = 'SQL Studio needs internet to load' }));
}};

APPS.editor = { name: 'Quadra Video', icon: '', open(body) {
  small(body, 720, 470);
  const video = el('video', { controls: true, playsInline: true }), fx = { contrast: 100, saturate: 100, brightness: 100 };
  const css = () => Object.entries(fx).map(([k, v]) => `${k}(${v}%)`).join(' ');
  const from = el('input', { type: 'range', min: 0, value: 0, max: 100, ariaLabel: 'Trim start' }), to = el('input', { type: 'range', min: 0, value: 100, max: 100, ariaLabel: 'Trim end' });
  const pick = el('input', { type: 'file', accept: 'video/*', hidden: true });
  pick.onchange = () => { if (pick.files[0]) video.src = URL.createObjectURL(pick.files[0]); };
  const time = r => r.value / 100 * video.duration;
  video.ontimeupdate = () => { if (video.duration && video.currentTime > time(to)) video.pause(); };
  from.oninput = () => { if (video.duration) video.currentTime = time(from); };
  let rec;
  const exportClip = async () => {
    if (!video.duration || !Number.isFinite(video.duration)) return toast('Import a video first');
    if (+from.value >= +to.value) return toast('Start must be before end');
    const c = el('canvas', { width: video.videoWidth, height: video.videoHeight }), x = c.getContext('2d'), parts = [];
    video.currentTime = time(from); await video.play();
    rec = new MediaRecorder(c.captureStream(30));
    rec.ondataavailable = e => parts.push(e.data);
    rec.onstop = () => save(URL.createObjectURL(new Blob(parts, { type: rec.mimeType })), `edit-${stamp()}.webm`);
    rec.start();
    const draw = () => { x.filter = css(); x.drawImage(video, 0, 0); if (video.paused || video.ended) rec.stop(); else requestAnimationFrame(draw); };
    draw();
  };
  body.append(el('div', { className: 'bar' }, tool('Import', () => pick.click()), tool('Export', exportClip), pick),
    el('div', { className: 'split' }, el('div', { className: 'stage' }, video),
      el('aside', {}, el('b', { textContent: 'Color Grading' }), ...Object.keys(fx).flatMap(k => [k, el('input', { type: 'range', min: 0, max: 200, value: 100, ariaLabel: k, oninput: e => { fx[k] = e.target.value; video.style.filter = css(); } })]))),
    el('div', { className: 'timeline' }, 'Start', from, 'End', to));
  onClose(body, () => video.pause());
}};
