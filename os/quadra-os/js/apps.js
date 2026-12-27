// नया ऐप जोड़ना हो तो APPS में एक entry डालें
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('qos_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('qos_' + k, JSON.stringify(v)); } catch {} }
};
const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};
const getFiles = () => store.get('files', { 'welcome.txt': 'QuadraOS में आपका स्वागत है!' });

function editor(body, name = 'note.txt') {
  const title = el('input', { value: name, ariaLabel: 'File name' });
  const text = el('textarea', { value: getFiles()[name] ?? '', ariaLabel: 'Text' });
  const save = el('button', { className: 'btn', textContent: 'Save' });
  save.onclick = () => {
    const f = getFiles();
    f[title.value.trim() || 'note.txt'] = text.value;
    store.set('files', f);
    save.textContent = 'Saved';
    setTimeout(() => save.textContent = 'Save', 1000);
  };
  body.replaceChildren(el('div', { className: 'row' }, title, save), text);
}

const APPS = {
  files: { name: 'Files', icon: '📁', open(body) {
    const draw = () => {
      const f = getFiles();
      const rows = Object.keys(f).map(n => {
        const open = el('button', { className: 'btn', textContent: '📄 ' + n, style: 'flex:1;text-align:left' });
        open.onclick = () => editor(body, n);
        const del = el('button', { textContent: '🗑️', ariaLabel: 'Delete ' + n });
        del.onclick = () => { if (confirm(n + ' delete करें?')) { delete f[n]; store.set('files', f); draw(); } };
        return el('div', { className: 'row' }, open, del);
      });
      const refresh = el('button', { textContent: '🔄 Refresh' });
      refresh.onclick = draw;
      body.replaceChildren(refresh, ...rows);
    };
    draw();
  }},
  notes: { name: 'Notes', icon: '📝', open: body => editor(body) },
  calc: { name: 'Calculator', icon: '🧮', open(body) {
    const out = el('input', { readOnly: true, ariaLabel: 'Result' });
    const keys = el('div', { className: 'keys' });
    [...'789/456*123-0.=+C'].forEach(k => {
      const b = el('button', { textContent: k });
      b.onclick = () => {
        if (k === 'C') out.value = '';
        else if (k === '=') {
          try { out.value = String(+Function('return ' + out.value.replace(/([+\-*/])(?=-)/g, '$1 '))().toFixed(10) * 1); }
          catch { out.value = 'Error'; }
        } else out.value = (out.value === 'Error' ? '' : out.value) + k;
      };
      keys.append(b);
    });
    body.append(out, keys);
  }},
  terminal: { name: 'Terminal', icon: '💻', open(body) {
    body.classList.add('term');
    const log = el('pre', { textContent: 'QuadraOS terminal — help लिखें\n' });
    const inp = el('input', { ariaLabel: 'Command' });
    const cmds = {
      help: () => 'help, ls, cat <file>, date, echo <text>, clear',
      ls: () => Object.keys(getFiles()).join('\n'),
      cat: a => getFiles()[a] ?? 'file नहीं मिली',
      date: () => new Date().toString(),
      echo: a => a
    };
    inp.onkeydown = e => {
      if (e.key !== 'Enter') return;
      const [c, ...a] = inp.value.trim().split(' ');
      if (c === 'clear') log.textContent = '';
      else log.textContent += `$ ${inp.value}\n${Object.hasOwn(cmds, c) ? cmds[c](a.join(' ')) : 'unknown command'}\n`;
      inp.value = '';
      body.scrollTop = body.scrollHeight;
    };
    body.append(log, el('div', { className: 'row' }, '$', inp));
  }},
  settings: { name: 'Settings', icon: '⚙️', open(body) {
    body.append('Wallpaper चुनें:');
    [['', 'Ocean'], ['sunset', 'Sunset'], ['slate', 'Slate']].forEach(([cls, label]) => {
      const b = el('button', { className: 'btn', textContent: label });
      b.onclick = () => { document.getElementById('desktop').className = cls; store.set('wall', cls); };
      body.append(b);
    });
  }},
  about: { name: 'About', icon: 'ℹ️', open: body => body.append(el('h2', { textContent: 'QuadraOS 0.1' }), 'वेब पर चलने वाला डेमो OS। HTML, CSS और JavaScript से बना।') }
};
