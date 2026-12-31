# QuadraOS 1.8
A web desktop built with HTML, CSS and JavaScript. Open `index.html` to run it.

## Features
- Boot screen, desktop icons, top bar (active app, date and time)
- Windows: drag, minimize, maximize, double-click title, snap to left or right edge
- Glass looks: Glassy, Glassy blur, Full blur
- Live wallpapers: Aurora, Stars, Waves
- Large Start menu with Pinned apps, Focus mode and Restart
- Search: Alt+Space or Ctrl+Space (apps, files, maths, web)
- Windows key support in fullscreen (Chrome, Edge)
- Apps: This PC, Files (folders), Notes, Paint, Calculator, Terminal, Settings, About
- Linux-style shell: pwd ls cd mkdir touch cat rm echo date uname neofetch clear
- Quadra Focus: Ctrl+Shift+F dims background windows

- Custom SVG icons: `node tools/make-icons.cjs` writes `assets/icons/`
- Browser and Video (YouTube) apps; YouTube playback needs a local server such as Live Server
- Drag and drop apps to Start menu Pinned and to the taskbar; right-click to unpin

- Full glass app windows, accent colors, card-style Settings
- Lock screen with large clock; calendar panel (click the taskbar clock)
- Ribbons live wallpaper (default for new users)

- Dark glass UI with traffic-light window buttons and glass mode selector
- File Explorer: sidebar, breadcrumb, icon grid, preview
- Code Editor with live HTML preview; terminal system summary and FPS graph
- Start menu with pinned apps, recent files and power button

- One glass style across all windows, menus and dock
- Quadra Wave live wallpaper; flat SVG icons
- Top menu bar with status tray, centered dock
- Notepad with menus and line/column status; new Calculator with keyboard support

- Quadra Photos, Camera, Sound Recorder and Clock apps
- Resize any window from all edges and corners
- Camera and microphone need permission (use Live Server); photos and recordings last until reload

- Quadra Paint with layers and shapes; Music player with visualizer and equalizer
- Task Manager (end task, live stats); Calendar with events and to-do list

- Calculator: Standard, Scientific (degrees), Converter, history
- Settings with sidebar, wallpaper thumbnails and glass sliders
- SQL Studio (sql.js, needs internet; sample data) and Video editor (trim, color, video-only export)
- Stronger glass effect

## Not built yet
- AI copilot; real email, chat and cloud sync (need a server)

- Mail (local demo), Cloud Drive (local files, star, trash), Browser with tabs and history

- Live wallpapers: Cyber Aurora, Prism Matrix, Neon Horizon, Liquid Silk, your own video, or a YouTube link
- New boot screen
- File Explorer can delete files and empty folders; calendar events can be deleted

- Desktop column (left or right), notification centre, lock screen, droplet cursor. See CHANGELOG.md

- Movable side dock; wallpaper previews; file details pane; Media Player
- Desktop right-click menu
- Windows, macOS and Linux shortcuts (F1 lists them); virtual desktops; Alt+Tab

## Changelog
- 1.5: new wallpapers, video and YouTube wallpaper, boot screen, bug fixes
- 1.4: Mail, Cloud Drive, tabbed Browser
- 1.3: Calculator modes, Settings, SQL Studio, Video editor
- 1.2: Paint, Music, Task Manager, Calendar
- 1.1: four media apps, window resizing
- 1.0: new wallpaper, icons, menu bar, Notepad, Calculator
- 0.6: redesign based on the v0.6 mockup
- 0.5: glass redesign, lock screen, calendar panel, Ribbons wallpaper
- 0.4: custom icons, Browser, Video, drag and drop pinning
- 0.3: This PC, folders, Paint, shell commands, new icons, bigger Start menu, snapping, Focus mode
- 0.2: glass themes, live wallpapers, search
- 0.1: first demo
