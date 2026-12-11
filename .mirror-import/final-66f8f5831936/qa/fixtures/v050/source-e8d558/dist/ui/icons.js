const paths = {
  pagoda: '<path d="M12 2v2m-7 5c3-.6 5.5-2 7-5 1.5 3 4 4.4 7 5-3 1-11 1-14 0Zm2 1v3m10-3v3M3 15c4-.7 7-2.1 9-4 2 1.9 5 3.3 9 4-4 1.2-14 1.2-18 0Zm4 2v4m10-4v4M4 22h16M11 18h2v4"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  lotus: '<path d="M12 18c-4-2-5-8 0-14 5 6 4 12 0 14Z"/><path d="M12 18C7 19 3 15 2 9c5 .1 8 2 10 9Zm0 0c5 1 9-3 10-9-5 .1-8 2-10 9ZM5 21h14"/>',
  swords: '<path d="M3 3l4 1 11 11-3 3L4 7 3 3ZM15 19l5-5m-3 3 4 4m-5-14 4-3 1-1-.7 4-4 4M8 14l-3 3m-2 4 4-4m-4-2 6 5"/>',
  sword: '<path d="m5 19 4-4m-4-2 6 6m-3-5L17 4l4-1-1 5-9 9"/>',
  bag: '<path d="M8 3h8l-2 5c4 3 7 7 6 10-.6 3-4 3-8 3s-7.4 0-8-3c-1-3 2-7 6-10L8 3Z"/><path d="M9 8h6m-5 7c1.5-2 4-1 4 0s-2 3-4 1"/>',
  book: '<path d="M3 4c4-1 6-1 9 1 3-2 5-2 9-1v15c-4-1-6-1-9 1-3-2-5-2-9-1V4Zm9 1v15"/>',
  scroll: '<path d="M4 6a3 3 0 0 1 3-3h12a2 2 0 0 1 2 2v3h-4V5a2 2 0 0 1 2-2M5 5v13a3 3 0 0 0 3 3h8m-8 0a3 3 0 0 0 3-3v-2h8v2a3 3 0 0 1-3 3M8 8h6m-6 4h5"/>',
  settings: '<path d="m10 3-1 3-2 1-3-.2-1 3 2 2-.1 2-1.4 2.5 2.3 2.4 2.7-1 2 .8 1.2 2.4h3l.9-2.9 2-1.1 2.7.4 1-3-2-2 .1-2 1-2.4-2.2-2.3-2.6 1-2-.9L13 3Z"/><circle cx="12" cy="12" r="3"/>',
  mountain: '<path d="m2 20 7-12 4 6 3-10 6 16H2Z"/><path d="m6.5 12 2.5 1 1.5-2"/>',
  leaf: '<path d="M20 3C9 2 3 8 5 15s13 6 15-12Zm-16 18L15 9"/>',
  flame: '<path d="M12 2c2 6-4 7-1 11 2-1 3-3 4-5 6 6 5 13-3 14-7 0-11-8-6-13 0 3 2 4 3 4-2-5 4-7 3-11Z"/>',
  gem: '<path d="m12 2 7 7-2 9-5 4-6-5-1-8 7-7Zm0 0-2 8 2 12 3-12-3-8ZM5 9l5 1 5 0 4-1"/>',
  sparkle: '<path d="m12 2 2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7L12 2Z"/>',
  star: '<path d="m12 3 2.3 6.2L21 10l-5 4.5 1.4 6.2-5.4-3.3-5.4 3.3L8 14.5 3 10l6.7-.8L12 3Z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 7-2.5 6.5L7 17l3-7 6-3Z"/>',
  pin: '<path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  moon: '<path d="M20.5 14a8.6 8.6 0 0 1-10.6-11A9.5 9.5 0 1 0 20.5 14Z"/>',
  volume: '<path d="M9 9H5v6h4l5 4V5l-5 4Zm8 0c2 2 2 4 0 6m3-9c4 4 4 8 0 12"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  x: '<path d="m5 5 14 14M19 5 5 19"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  shield: '<path d="m12 2 8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6l8-4Z"/><path d="m8 12 3 3 5-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  drop: '<path d="M12 2C10 7 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13Z"/>',
  heart: '<path d="M12 21 4 13C-1 6 7 1 12 7c5-6 13-1 8 6l-8 8Z"/>',
  wolf: '<path d="M3 4l6 3 3-1 4 1 5-4-1 11-8 7-8-7L3 4Zm4 8 2 1m6 0 2-1m-7 4h4"/>',
  menu: '<path d="M3 5h18M3 12h18M3 19h18"/>',
  play: '<path d="m7 3 13 9-13 9V3Z"/>',
  pause: '<path d="M8 4v16m8-16v16"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',
  download: '<path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  cloud: '<path d="M6 18a5 5 0 0 1 0-10 7 7 0 0 1 13-1 5.5 5.5 0 0 1 0 11"/><path d="m8 16 3 3 5-6"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8l10-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  more: '<circle cx="4" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="20" cy="12" r="1.3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
  shuffle: '<path d="M3 6h3c4 0 6 12 10 12h4m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-4m4-5 2-3h4m-3-3 3 3-3 3"/>'
};
export function ico(id, size = 20) {
  return '<svg aria-hidden="true" class="icon" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">' + (paths[id] || paths.sparkle) + '</svg>'
}
export function brand() {
  return '<svg aria-hidden="true" viewBox="0 0 48 48" fill="none" class="brandmark"><g stroke="currentColor" stroke-linejoin="round"><path d="M24 2 44 13v22L24 46 4 35V13Z" stroke-width="1.2"/><path d="M24 6 40 15v18l-16 9-16-9V15Z" opacity=".35"/><path d="m10 31 10-16 5 8 4-10 10 18-15-6-14 6Z" stroke-width="1.6"/><path d="m17 24 3-1 2-4m3 4 4-5 2 5m-14 9 7-3 7 3m-10 3 3-1 4 1" stroke-width="1.4"/></g></svg>'
}
