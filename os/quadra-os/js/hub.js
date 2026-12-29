const tabsBar = (names, pick) => {
  const box = el('div', { className: 'bar tabs' }, ...names.map((n, i) => {
    const b = tool(n, () => { [...box.children].forEach(t => t.classList.toggle('on', t === b)); pick(n); });
    b.classList.toggle('on', !i); return b;
  }));
  return box;
};

APPS.mail = { name: 'Quadra Mail', icon: '', open(body) {
  small(body, 820, 480);
  const seed = [
    { from: 'Amir Sohail', sub: 'WebOS UI Feedback', text: 'Please review the new glass windows and share your notes.', box: 'Inbox' },
    { from: 'GitHub', sub: 'PR #24 Merged', text: 'This is a demo message. No real account is connected.', box: 'Inbox' },
    { from: 'Quadra Team', sub: 'WebOS Beta Release Notes v1.0', text: 'Hey,\n\nThank you for testing the WebOS beta. This mailbox is a local demo.', box: 'Inbox' }];
  const all = () => store.get('mail', seed);
  let folder = 'Inbox', open = null, query = '';
  const list = el('div', { className: 'mlist' }), read = el('div', { className: 'page' });
  const draw = () => {
    const items = all().filter(m => m.box === folder && (m.from + m.sub).toLowerCase().includes(query));
    list.replaceChildren(el('b', { textContent: folder }), ...items.map(m => el('button', { className: 'msg' + (open?.sub === m.sub ? ' on' : ''), onclick: () => { open = m; draw(); } },
      el('span', { className: 'avatar', textContent: m.from[0] }), el('span', {}, el('b', { textContent: m.from }), el('div', { textContent: m.sub }), el('small', { textContent: m.text.slice(0, 40) })))));
    if (!open || open.box !== folder) return read.replaceChildren('Select a message');
    const mail = to => location.href = `mailto:${to}?subject=${encodeURIComponent('Re: ' + open.sub)}`;
    read.replaceChildren(el('h3', { textContent: open.sub }), el('div', { className: 'row' }, el('span', { className: 'avatar', textContent: open.from[0] }), el('b', { textContent: open.from })),
      el('p', { textContent: open.text, className: 'mtext' }),
      el('div', { className: 'row' }, tool('↩ Reply', () => mail('')), tool('↪ Forward', () => mail('')), tool('🗑 Delete', () => { store.set('mail', all().filter(m => m.sub !== open.sub || m.box !== open.box)); open = null; draw(); })));
  };
  const note = el('input', { placeholder: 'Write a message…', ariaLabel: 'Message' });
  const send = () => {
    const text = note.value.trim(); if (!text) return;
    store.set('mail', [{ from: 'Me', sub: text.slice(0, 30) + ' · ' + stamp(), text, box: 'Sent' }, ...all()]);
    note.value = ''; toast('Saved to Sent (demo: nothing is emailed)'); draw();
  };
  note.onkeydown = e => { if (e.key === 'Enter') send(); };
  const search = el('input', { placeholder: 'Filter', ariaLabel: 'Filter', oninput: e => { query = e.target.value.toLowerCase(); draw(); } });
  const side = el('aside', { className: 'nav' }, el('b', { textContent: '✉ Quadra Mail' }), ...['Inbox', 'Sent', 'Drafts', 'Spam'].map(f => tool(f, () => { folder = f; open = null; draw(); })),
    el('small', { textContent: 'CHANNELS' }), ...['# general', '# dev-team', '# design-system'].map(c => el('span', { textContent: c })),
    el('small', { textContent: 'CONTACTS' }), ...['Amir Sohail', 'Quadra Team'].map(c => el('span', { textContent: '🟢 ' + c })));
  const views = n => toast(n === 'Mail' ? 'Mail' : n + ' needs a chat server');
  body.append(tabsBar(['Mail', 'Direct Messages', 'Channels', 'Meetings'], views), el('div', { className: 'split' }, side, el('div', { className: 'mcol' }, search, list), el('div', { className: 'mread' }, read, el('div', { className: 'row' }, note, btn('➤', send)))));
  draw();
}};

APPS.cloud = { name: 'Quadra Cloud Drive', icon: '', open(body) {
  small(body, 760, 470);
  let view = 'My Drive', dir = '', query = '';
  const grid = el('div', { className: 'drive' }), crumb = el('b'), used = el('small'), bar = el('progress', { max: 5120 });
  const meta = key => new Set(store.get(key, []));
  const flip = (key, v) => { const s = meta(key); s.has(v) ? s.delete(v) : s.add(v); store.set(key, [...s]); draw(); };
  const draw = () => {
    const files = getFiles(), star = meta('star'), trash = meta('trash');
    crumb.textContent = ['My Cloud', ...(view === 'My Drive' ? dir.split('/').filter(Boolean) : [view])].join('  ›  ');
    const names = Object.keys(files).filter(f => (view === 'Trash' ? trash.has(f) : !trash.has(f)) && (view !== 'Starred' || star.has(f)) && (view !== 'My Drive' || query || parent(f) === dir) && view !== 'Shared with Me' && base(f).toLowerCase().includes(query));
    const folders = view === 'My Drive' && !query ? getDirs().filter(d => parent(d) === dir) : [];
    grid.replaceChildren(...folders.map(d => el('button', { className: 'dcard', onclick: () => { dir = d; draw(); } }, pic('folder'), el('b', { textContent: base(d) }), el('small', { textContent: Object.keys(files).filter(f => parent(f) === d && !trash.has(f)).length + ' items' }))),
      ...names.map(f => el('div', { className: 'dcard' }, el('button', { onclick: () => { openApp('notes'); editor(tasks.lastChild.win.querySelector('.body'), f); } }, pic('file'), el('b', { textContent: base(f) })),
        el('small', { textContent: files[f].length + ' B' }), el('div', { className: 'row' }, tool(star.has(f) ? '★' : '☆', () => flip('star', f)), tool(view === 'Trash' ? 'Restore' : '🗑', () => flip('trash', f))))));
    if (!grid.children.length) grid.textContent = 'Nothing here yet.';
    const kb = JSON.stringify(files).length / 1024; bar.value = kb; used.textContent = `${kb.toFixed(1)} KB of ~5 MB used`;
  };
  const pick = el('input', { type: 'file', accept: 'text/*,.md,.json,.js,.css,.html,.csv', multiple: true, hidden: true });
  pick.onchange = async () => {
    for (const f of pick.files) {
      if (f.size > 500000) { toast(f.name + ' is too large'); continue; }
      const text = await f.text(), path = dir ? `${dir}/${f.name}` : f.name;
      store.set('files', { ...getFiles(), [path]: text });
    }
    pick.value = ''; draw();
  };
  const side = el('aside', { className: 'nav' }, el('b', { textContent: '☁ Cloud Drive' }), ...['My Drive', 'Shared with Me', 'Starred', 'Trash'].map(v => tool(v, () => { view = v; dir = ''; draw(); })), tool('⇪ Upload', () => pick.click()), pick, el('small', { textContent: 'Local only: no cloud server connected' }));
  body.append(el('div', { className: 'split' }, side, el('div', { className: 'page' }, el('div', { className: 'row' }, crumb, el('input', { placeholder: 'Search', ariaLabel: 'Search', oninput: e => { query = e.target.value.toLowerCase(); draw(); } })), used, bar, grid)));
  draw();
}};

APPS.browser.open = body => {
  small(body, 780, 480);
  const tabs = []; let cur;
  const strip = el('div', { className: 'bar btabs' }), view = el('div', { className: 'stage' }), address = el('input', { placeholder: 'Search or enter address', ariaLabel: 'Address' });
  const marks = [['YouTube video', 'https://youtu.be/aqz-KE-bpKQ'], ['Wikipedia', 'https://en.wikipedia.org'], ['Example', 'https://example.com']];
  const home = () => el('div', { className: 'home' }, el('h2', { textContent: 'Quadra Dashboard' }),
    el('div', { className: 'drive' }, ...[['Files', Object.keys(getFiles()).length], ['Folders', getDirs().length], ['Apps', Object.keys(APPS).length]].map(([n, v]) => el('div', { className: 'card' }, n, el('h2', { textContent: v })))),
    el('b', { textContent: 'Bookmarks' }), el('div', { className: 'chips' }, ...marks.map(([n, u]) => el('button', { textContent: n, onclick: () => go(u) }))));
  const render = () => {
    strip.replaceChildren(...tabs.map(t => el('span', { className: 'btab' + (t === cur ? ' on' : '') }, tool(t.title, () => { cur = t; render(); }), tool('✕', () => close(t)))), tool('＋', add));
    tabs.forEach(t => t.node.hidden = t !== cur);
    address.value = cur.history[cur.at] ?? '';
  };
  const load = () => {
    const url = cur.history[cur.at];
    if (!url) { cur.title = 'New tab'; cur.node.replaceChildren(home()); return render(); }
    const id = videoId(url), frame = el('iframe', { className: 'web', title: 'Web page', allow: 'fullscreen; encrypted-media', referrerPolicy: 'strict-origin-when-cross-origin' });
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms');
    frame.src = id ? 'https://www.youtube-nocookie.com/embed/' + id : url;
    cur.title = new URL(url).hostname.replace('www.', ''); cur.node.replaceChildren(frame); render();
  };
  const go = text => {
    const t = text.trim(); if (!t) return;
    if (t.includes(' ') || !t.includes('.')) return newTab('https://www.google.com/search?q=' + encodeURIComponent(t));
    let url; try { url = new URL(/^https?:\/\//i.test(t) ? t : 'https://' + t); } catch { return; }
    if (url.origin === location.origin) return;
    cur.history = [...cur.history.slice(0, cur.at + 1), url.href]; cur.at++; load();
  };
  function add() { cur = { title: 'New tab', history: [''], at: 0, node: el('div', { className: 'tabpage' }) }; tabs.push(cur); view.append(cur.node); load(); }
  function close(t) { if (tabs.length === 1) return body.closest('.win').querySelector('[aria-label=Close]').click(); t.node.remove(); tabs.splice(tabs.indexOf(t), 1); if (t === cur) cur = tabs.at(-1); render(); }
  const step = n => { if (cur.at + n >= 0 && cur.at + n < cur.history.length) { cur.at += n; load(); } };
  address.onkeydown = e => { if (e.key === 'Enter') go(address.value); };
  body.append(strip, el('div', { className: 'row' }, tool('←', () => step(-1)), tool('→', () => step(1)), tool('⟳', load), address, tool('↗', () => cur.history[cur.at] && newTab(cur.history[cur.at]))), view);
  add();
};
