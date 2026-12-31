// Linux (GNOME and common desktops)
[['Ctrl+Alt+KeyT', 'Terminal', act.open('terminal')], ['Ctrl+Alt+KeyL', 'Lock', act.lock], ['Ctrl+Alt+KeyD', 'Show desktop', act.showDesktop], ['Ctrl+Alt+ArrowRight', 'Next workspace', act.nextSpace],
  ['Ctrl+Alt+ArrowLeft', 'Previous workspace', act.prevSpace], ['Ctrl+Alt+Numpad7', 'Top left quarter', act.quarter('0px', '0px')], ['Ctrl+Alt+Numpad9', 'Top right quarter', act.quarter('50%', '0px')],
  ['Ctrl+Alt+Numpad1', 'Bottom left quarter', act.quarter('0px', '50%')], ['Ctrl+Alt+Numpad3', 'Bottom right quarter', act.quarter('50%', '50%')], ['Alt+F10', 'Toggle maximize', act.zoom],
  ['Alt+F9', 'Minimize', act.minimize], ['Alt+F2', 'Run command', act.open('terminal')], ['Meta+KeyA', 'All apps', act.start], ['Meta+KeyH', 'Hide window', act.minimize], ['Meta+KeyV', 'Notifications', act.notices]
].forEach(([c, l, r]) => bind('Linux', c, l, r));
