// Notification centre with calendar, opened from the top clock
const notices = [];
new MutationObserver(all => all.forEach(m => m.addedNodes.forEach(n => {
  if (n.classList?.contains('toast')) notices.unshift({ text: n.textContent, at: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) });
  notices.length = Math.min(notices.length, 20);
}))).observe(document.body, { childList: true });

const drawCentre = () => {
  const d = new Date(), y = d.getFullYear(), m = d.getMonth();
  const cells = [...'SMTWTFS', ...Array(new Date(y, m, 1).getDay()).fill(''), ...Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => i + 1)];
  panel.classList.add('centre');
  panel.replaceChildren(
    el('div', { className: 'row head' }, el('b', { textContent: 'Notifications' }), tool('Clear all', () => { notices.length = 0; drawCentre(); })),
    el('div', { className: 'feed' }, ...(notices.length ? notices.map(n => el('div', { className: 'card' }, el('small', { textContent: n.at }), n.text)) : ['No new notifications'])),
    el('b', { textContent: d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }) }),
    el('div', { className: 'cal' }, ...cells.map(n => el('span', { textContent: n, className: n === d.getDate() ? 'today' : '' }))),
    el('div', { className: 'chips' }, btn('Focus mode', () => document.body.classList.toggle('focus')), btn('Lock', () => { panel.hidden = true; lock.classList.remove('gone'); })));
};
$('#clock').onclick = () => { menu.hidden = true; if (panel.hidden) drawCentre(); panel.hidden = !panel.hidden; };
