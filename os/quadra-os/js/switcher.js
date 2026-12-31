// Alt+Tab window switcher (Alt+` also works when the system keeps Alt+Tab)
const switcher = el('div', { className: 'switcher', hidden: true });
document.body.append(switcher);
let choices = [], at = 0;
const cycle = step => {
  if (switcher.hidden) { choices = [...tasks.children].map(t => t.win).filter(w => !w.classList.contains('away')).sort((a, b) => b.style.zIndex - a.style.zIndex); at = 0; }
  if (!choices.length) return;
  at = (at + step + choices.length) % choices.length;
  switcher.replaceChildren(...choices.map((w, i) => el('div', { className: i === at ? 'on' : '', textContent: w.querySelector('.title span').textContent.trim() })));
  switcher.hidden = false;
};
const pickWindow = () => { if (switcher.hidden) return; switcher.hidden = true; if (choices[at]?.isConnected) focusWin(choices[at]); };
addEventListener('keyup', e => { if (e.key === 'Alt') pickWindow(); });
addEventListener('blur', () => switcher.hidden = true);
['Tab', 'Backquote'].forEach(k => { bind('Windows', 'Alt+' + k, 'Switch window', () => cycle(1)); bind('Windows', 'Alt+Shift+' + k, 'Switch window backwards', () => cycle(-1)); });
