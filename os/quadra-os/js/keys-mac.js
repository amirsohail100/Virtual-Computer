// macOS (Cmd is the Meta key)
[['Meta+KeyQ', 'Quit app', act.quit], ['Meta+KeyW', 'Close window', act.close], ['Meta+KeyM', 'Minimize', act.minimize], ['Meta+KeyH', 'Hide window', act.minimize],
  ['Alt+Meta+KeyH', 'Hide other windows', act.others], ['Meta+Comma', 'Settings', act.open('settings')], ['Meta+KeyN', 'New note', act.open('notes')], ['Shift+Meta+KeyG', 'Go to folder', act.open('files')],
  ['Shift+Meta+KeyU', 'Utilities', act.open('tasks')], ['Ctrl+Meta+KeyF', 'Fullscreen', act.full], ['Ctrl+Meta+KeyQ', 'Lock', act.lock], ['F3', 'Show desktop', act.showDesktop], ['F4', 'Start menu', act.start]
].forEach(([c, l, r]) => bind('macOS', c, l, r));
