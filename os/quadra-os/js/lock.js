// Cleaner lock screen: large clock on top, sign-in card below
const user = el('div', { className: 'who' }, el('span', { textContent: 'A' }), el('b', { textContent: 'Amir Sohail' }), el('small', { textContent: 'Click or press Enter to sign in' }));
const clockBox = el('div', { className: 'when' }, big, day);
lock.replaceChildren(clockBox, user);
