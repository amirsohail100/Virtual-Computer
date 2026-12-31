// Run: node tools/make-icons.cjs  ->  writes assets/icons/*.svg
const fs = require('fs'), path = require('path');
const out = path.join(__dirname, '..', 'assets', 'icons');
const r = (x, y, w, h, rx, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${extra}/>`;
const c = (x, y, rad, f) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}"/>`;
const p = (d, f, s = 'none', w = 0) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const icons = {
  pc: ['#56ccf2', '#2457d6', r(20, 24, 88, 62, 9, '#eaf6ff') + r(26, 30, 76, 50, 5, '#163a8a') + p('M26 70 52 46l20 18 12-10 18 16v10H26z', '#38d9c0') + c(86, 43, 7, '#ffd166') + p('M54 86h20l4 16H50z', '#cfe4f7') + r(40, 101, 48, 7, 3.5, '#fff')],
  files: ['#3b4b7a', '#17213f', p('M20 36q0-8 8-8h24l10 11h38q8 0 8 8v45H20z', '#e79a12') + r(30, 42, 68, 40, 5, '#fff', 'transform="rotate(-4 64 62)"') + p('M16 56q0-7 7-7h82q7 0 7 7l-5 40q-1 7-8 7H29q-7 0-8-7z', '#ffc53d') + r(48, 74, 32, 7, 3.5, '#fff8')],
  notes: ['#ffd86b', '#f2742c', r(28, 18, 72, 92, 10, '#fffdf5') + r(28, 18, 72, 22, 10, '#ff5d5d') + [46, 64, 82].map(x => c(x, 29, 4, '#fff')).join('') + p('M42 56h44M42 70h44M42 84h26', 'none', '#9aa4b8', 6) + p('m76 100 26-34 10 8-26 34-12 4z', '#2f6bff', '#fff', 3)],
  paint: ['#ff8fcf', '#7b3ff2', p('M62 20C32 20 16 43 18 66c3 30 36 46 52 35 9-7-3-16 6-23s34 3 35-21c1-21-20-37-49-37z', '#fff7ef') + c(42, 48, 9, '#ff5252') + c(66, 37, 9, '#ffc727') + c(90, 50, 9, '#22c58b') + c(38, 74, 9, '#2f8cff') + p('m70 88 34-40', 'none', '#6b3b1f', 9)],
  calc: ['#4be3ac', '#0b7a6e', r(30, 16, 68, 96, 14, '#10272b') + r(39, 26, 50, 22, 5, '#b9ffe0') + p('M66 37h16', 'none', '#0b5b4e', 6) + [0, 1, 2].flatMap(i => [0, 1, 2].map(j => r(39 + j * 18, 56 + i * 17, 13, 12, 4, j == 2 ? '#ffb020' : '#e8f3f1'))).join('')],
  terminal: ['#4a5368', '#0c101a', r(18, 24, 92, 80, 10, '#070a12') + r(18, 24, 92, 17, 8, '#2b3346') + c(29, 33, 3.5, '#ff5f57') + c(40, 33, 3.5, '#febc2e') + c(51, 33, 3.5, '#28c840') + p('m31 57 16 13-16 13', 'none', '#5dffa8', 8) + p('M56 87h28', 'none', '#fff', 8)],
  settings: ['#b8c2d3', '#4d5872', Array.from({ length: 8 }, (_, i) => r(55, 17, 18, 26, 6, '#fff', `transform="rotate(${i * 45} 64 64)"`)).join('') + c(64, 64, 33, '#fff') + c(64, 64, 18, '#4d5872') + c(64, 64, 8, '#56ccf2')],
  folder: ['#1d2b3a', '#101822', p('M16 34q0-8 8-8h26l10 12h44q8 0 8 8v50q0 8-8 8H24q-8 0-8-8z', '#2f9fe0') + r(16, 50, 96, 54, 8, '#6fd0ff')],
  file: ['#41546b', '#222e3e', p('M34 18h42l22 22v70H34z', '#fff') + p('M76 18v22h22z', '#b9c6d8') + p('M46 58h40M46 74h40M46 90h24', 'none', '#8a9ab0', 6)],
  code: ['#2b8cff', '#123a8c', p('M46 40 22 64l24 24M82 40l24 24-24 24M72 32 56 96', 'none', '#fff', 10)],
  logo: ['#12303f', '#0b1622', p('M34 34h60v40M94 94H34V34', 'none', '#35e0d0', 15) + p('m62 62 36 36', 'none', '#8b6cff', 17)],
  about: ['#9d8bff', '#3d2bb8', c(64, 64, 42, '#fff') + c(64, 45, 7, '#4a34d0') + r(57, 58, 14, 36, 7, '#4a34d0')],
  browser: ['#35e0d0', '#1653c7', c(64, 64, 45, '#eafcff') + c(64, 64, 37, '#1d6fe0') + p('M27 64h74M64 27c-28 24-28 50 0 74M64 27c28 24 28 50 0 74', 'none', '#bfefff', 3) + p('m86 34-15 37-19-13z', '#ff5d6c') + p('m42 94 10-36 19 13z', '#fff')],
  video: ['#ff9966', '#c2185b', r(20, 48, 88, 56, 10, '#1b1030') + r(20, 26, 88, 18, 5, '#fff', 'transform="rotate(-7 64 35)"') + p('m36 39 12-16m12 13 12-16m12 13 12-16', 'none', '#1b1030', 8) + p('m53 61 29 15-29 15z', '#fff')]
};

// Flat icons (no background tile)
const flat = art => [null, null, art];
const folder = (back, front, mark = '') => flat(p('M10 30q0-8 8-8h32l12 13h48q8 0 8 8v55q0 8-8 8H18q-8 0-8-8z', back) + r(10, 46, 108, 60, 8, front) + mark);
Object.assign(icons, {
  folder: folder('#2b93d1', '#6ccbf5'),
  files: folder('#e39b16', '#ffd45c', r(10, 82, 108, 12, 0, '#3aa0e8')),
  pc: flat(r(10, 18, 108, 76, 8, '#1c6fb8') + r(16, 24, 96, 64, 4, '#55c8f2') + p('M16 24h96L16 88z', '#7fdcfa') + p('M50 94h28l5 16H45z', '#b9c6d2') + r(36, 108, 56, 7, 3, '#dfe7ee')),
  terminal: flat(r(10, 20, 108, 88, 12, '#20252d', 'stroke="#8b95a5" stroke-width="4"') + p('m30 46 20 16-20 16', 'none', '#fff', 9) + p('M58 84h34', 'none', '#fff', 9)),
  settings: flat(Array.from({ length: 8 }, (_, i) => r(53, 8, 22, 30, 7, '#aeb9c6', `transform="rotate(${i * 45} 64 64)"`)).join('') + c(64, 64, 42, '#aeb9c6') + c(64, 64, 26, '#56616f') + c(64, 64, 13, '#4aa8f0')),
  notes: flat(r(24, 14, 80, 104, 10, '#5cc4e8') + r(32, 28, 64, 82, 4, '#f4fbff') + p('M42 46h44M42 62h44M42 78h44M42 94h28', 'none', '#4b7f9c', 5) + [40, 56, 72, 88].map(x => r(x - 3, 6, 7, 20, 3, '#27586e')).join('')),
  wallpaper: flat(r(12, 20, 104, 88, 14, '#8b6cf0') + c(44, 48, 11, '#ffe08a') + p('m12 92 34-32 24 22 18-16 28 26v2q0 14-14 14H26q-14 0-14-14z', '#3fd0d4'))
});

for (const k of ['browser', 'calc', 'paint', 'video']) icons[k] = flat(icons[k][2]);
icons.code = flat(icons.code[2].replaceAll('#fff', '#2ea8ff'));
icons.about = flat(c(64, 64, 52, '#7b68ee') + c(64, 40, 8, '#fff') + r(56, 54, 16, 46, 8, '#fff'));

Object.assign(icons, {
  photos: flat(r(8, 20, 112, 88, 14, '#eaf4ff') + r(16, 28, 96, 72, 8, '#3fa9f5') + c(42, 52, 11, '#ffd54a') + p('m16 92 32-30 22 20 18-16 24 22v4q0 8-8 8H24q-8 0-8-8z', '#1f8f6a')),
  camera: flat(p('M40 30l8-12h32l8 12z', '#9aa7b5') + r(8, 28, 112, 80, 14, '#3a4454') + c(64, 68, 30, '#dfe7ee') + c(64, 68, 21, '#1c6fb8') + c(55, 60, 6, '#fff')),
  recorder: flat(r(44, 10, 40, 72, 20, '#ff5d6c') + p('M26 60q0 38 38 38t38-38M64 100v18M44 118h40', 'none', '#dfe7ee', 9)),
  clock: flat(c(64, 64, 56, '#dfe7ee') + c(64, 64, 47, '#1c2a3d') + p('M64 30v34l22 14', 'none', '#fff', 8) + c(64, 64, 6, '#35e0d0'))
});

Object.assign(icons, {
  music: flat(r(8, 8, 112, 112, 28, '#e0447c') + p('M50 90V38l46-10v50', 'none', '#fff', 8) + c(40, 91, 13, '#fff') + c(86, 79, 13, '#fff')),
  tasks: flat(r(8, 18, 112, 92, 12, '#1c2a3d', 'stroke="#8b9bb0" stroke-width="4"') + p('M18 74h22l12-34 18 56 14-38 8 16h18', 'none', '#35e0d0', 7)),
  calendar: flat(r(12, 18, 104, 96, 14, '#f4f8ff') + p('M12 46V32q0-14 14-14h76q14 0 14 14v14z', '#2b8cff') + [0, 1, 2].flatMap(i => [0, 1].map(j => r(28 + i * 27, 60 + j * 24, 18, 15, 4, i == 1 && j == 1 ? '#ff5d6c' : '#9aa9bd'))).join(''))
});

Object.assign(icons, {
  sql: flat([92, 68, 44].map(y => p(`M24 ${y - 12}v24q0 14 40 14t40-14V${y - 12}z`, '#2b8cff', '#bfe0ff', 3)).join('') + '<ellipse cx="64" cy="32" rx="40" ry="14" fill="#7cc4ff"/>'),
  editor: flat(r(8, 24, 112, 80, 14, '#7b3ff2') + p('M50 44v40l36-20z', '#fff') + r(20, 112, 88, 8, 4, '#35e0d0'))
});

Object.assign(icons, {
  mail: flat(r(8, 24, 112, 82, 14, '#2b8cff') + p('m16 36 48 36 48-36', 'none', '#fff', 9)),
  cloud: flat(p('M34 102q-26 0-26-24 0-20 22-24 4-28 34-28 28 0 34 28 22 2 22 24t-26 24z', '#4fc3ff', '#e4f6ff', 4))
});

icons.shortcuts = flat(r(8, 30, 112, 70, 12, '#3a4a66') + [0, 1, 2, 3].flatMap(i => [0, 1].map(j => r(20 + i * 24, 42 + j * 18, 16, 12, 3, '#fff'))).join('') + r(36, 80, 56, 10, 4, '#35e0d0'));

fs.mkdirSync(out, { recursive: true });
for (const [name, [a, b, art]] of Object.entries(icons)) {
  fs.writeFileSync(path.join(out, name + '.svg'),
    a === null ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">${art}</svg>` :
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${r(4, 4, 120, 120, 30, 'url(#g)')}<path d="M4 52V34Q4 4 34 4h60q30 0 30 30v8Q66 34 4 52z" fill="#fff" opacity=".18"/>${art}</svg>`);
}
console.log('Made', Object.keys(icons).length, 'icons in', out);
