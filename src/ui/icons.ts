const icons: Record<string, string> = {
  pause: '<path stroke-width="5" d="M8 5v14M16 5v14"/>',
  volume: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14"/>',
  mute: '<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  map: '<path d="M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zm7-3v15m6-12v15"/>',
  suit: '<path d="M9 4a3 3 0 0 0 6 0l7 4-3 5-3-2v10H8V11l-3 2-3-5z"/>',
  reset: '<path d="M4 9a8.5 8.5 0 1 1 .7 8M4 3v6h6"/>',
  hint: '<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zm1 4h4"/>',
  next: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  star: '<path fill="currentColor" d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  aim: '<circle cx="12" cy="12" r="7"/><path d="M2 12h6m8 0h6M12 2v6m0 8v6"/>',
  play: '<path d="M6 3l14 9-14 9z" fill="currentColor"/>',
  log: '<path d="M5 4h14v16H5zm4 5h6m-6 5h4"/>',
  daily:
    '<circle cx="12" cy="12" r="6"/><path d="M2 12h1m18 0h1M12 2v1m0 18v1M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
  pair: '<circle cx="8" cy="8" r="4"/><path d="M2 20c0-9 12-9 12 0M15 4a4 4 0 0 1 0 8m2 3q5 0 5 5"/>',
}
export const icon = (key: string) =>
  icons[key]
    ? '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      icons[key] +
      '</svg>'
    : ''
export const btn = (id: string, label: string, symbol = '', cls = '', disabled = false) =>
  '<button data-id="' +
  id +
  '" class="' +
  cls +
  '" aria-label="' +
  label +
  '" title="' +
  label +
  '" ' +
  (disabled ? 'disabled' : '') +
  '>' +
  icon(symbol) +
  (cls.includes('round') ? '' : label) +
  '</button>'
export const stars = (bits: number) =>
  '<span class="stars">' +
  [1, 2, 4].map((n) => '<i class="' + (bits & n ? 'on' : '') + '">' + icon('star') + '</i>').join('') +
  '</span>'
