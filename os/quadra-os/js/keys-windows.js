// Windows 11
[['Meta+KeyE', 'File Explorer', act.open('files')], ['Meta+KeyI', 'Settings', act.open('settings')], ['Meta+KeyS', 'Search', act.search], ['Meta+KeyQ', 'Search', act.search],
  ['Meta+KeyR', 'Terminal (Run)', act.open('terminal')], ['Meta+KeyX', 'Task Manager', act.open('tasks')], ['Meta+KeyD', 'Show or restore desktop', act.showDesktop], ['Meta+KeyM', 'Minimize all', act.showDesktop],
  ['Meta+KeyL', 'Lock', act.lock], ['Meta+KeyA', 'Quick panel', act.notices], ['Meta+KeyN', 'Notifications and calendar', act.notices], ['Meta+KeyW', 'Calendar', act.open('calendar')],
  ['Meta+ArrowLeft', 'Snap left', act.left], ['Meta+ArrowRight', 'Snap right', act.right], ['Meta+ArrowUp', 'Maximize', act.maximize], ['Meta+ArrowDown', 'Restore or minimize', act.restore],
  ['Meta+Home', 'Minimize other windows', act.others], ['Meta+KeyZ', 'Center window', act.center], ['Ctrl+Meta+KeyD', 'New desktop', act.newSpace], ['Ctrl+Meta+ArrowRight', 'Next desktop', act.nextSpace],
  ['Ctrl+Meta+ArrowLeft', 'Previous desktop', act.prevSpace], ['Ctrl+Meta+F4', 'Close desktop', act.closeSpace], ['Alt+F4', 'Close window', act.close], ['Ctrl+Shift+Escape', 'Task Manager', act.open('tasks')],
  ['F11', 'Fullscreen', act.full], ...[1, 2, 3, 4, 5].map(n => ['Meta+Digit' + n, 'Open pinned app ' + n, act.pinned(n - 1)])
].forEach(([c, l, r]) => bind('Windows', c, l, r));
