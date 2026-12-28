export const sharpChevronPath = 'M0 32 32 0 64 32 54 26.5 32 6.5 10 26.5Z';

const icons = {
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  web:'M2.5 4.5h19v15h-19z M2.5 8.5h19 M6 6.5h.2m2 0h.2',
  film:'M3 7l7 5-7 5V7z M14 5h7v14h-7 M15 8h2m-2 4h2m-2 4h2',
  aperture:'M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19z M12 2.5l4.8 8.3m3.3-4.1-4.8 8.3m6.1 0h-9.6m.2 6.5-4.8-8.3m-3.3 4.1 4.8-8.3m-6.1 0h9.6',
  pen:'m3 21 3-10 10-7 4 4-7 10-10 3z M6 11l7 7 M3 21l7-7 M16 4l2-2 4 4-2 2',
  brand:'m12 2 9 5v9l-9 6-9-6V7l9-5z M7 15V9l5 4 5-4v6', 
  left:'m14 5-7 7 7 7', right:'m10 5 7 7-7 7', open:'M7 17 17 7M8 7h9v9', expand:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
  collapse:'M3 8h5V3m8 0v5h5m0 8h-5v5M3 16h5v5',
  link:'m10 14 4-4m-5 2-2 2a3.5 3.5 0 0 0 5 5l3-3a3.5 3.5 0 0 0 0-5m0 1 2-2a3.5 3.5 0 0 0-5-5l-3 3a3.5 3.5 0 0 0 0 5',
  book:'M12 6C8.5 3.8 5.2 4.4 2.5 5.5V19c3-1.3 6.4-1.5 9.5.5 3.1-2 6.5-1.8 9.5-.5V5.5C18.8 4.4 15.5 3.8 12 6Zm0 0v13',
  close:'M6 6l12 12M18 6 6 18', play:'m9 6 10 6-10 6Z', cube:'m12 2.5 8.5 4.9v9.2L12 21.5l-8.5-4.9V7.4Zm0 9.6 8.5-4.7M12 12.1 3.5 7.4M12 12.1v9.4',
};
export const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;

// Same glass contours as the Portfolio rail. The text light is masked
// independently so it follows the pointer without colouring the cover.
export function playerMark(mark) {
  if (mark === 'book') return icon('book');
  return `<span aria-hidden="true" class="mm-player-mark" data-mark="${mark}"><i class="mm-ink-mark"></i></span>`;
}

// The same silhouette is used for static SVG masks and every lit navigation mark.
export function sharpChevron(direction, className = '') {
  const orientations = {
    up: ['0 0 64 32', 'translate(0 0)'],
    down: ['0 0 64 32', 'translate(64 32) rotate(180)'],
    left: ['0 0 32 64', 'translate(0 64) rotate(-90)'],
    right: ['0 0 32 64', 'translate(32 0) rotate(90)'],
    diagonal: ['0 0 45.255 45.255', 'translate(45.255 0) rotate(45) translate(-32 0)'],
  };
  const [viewBox, transform] = orientations[direction];
  return `<svg class="${className}" viewBox="${viewBox}" fill="currentColor" aria-hidden="true" focusable="false"><path transform="${transform}" d="${sharpChevronPath}"/></svg>`;
}

// A corner chevron has an amber halo underneath: a separate, unmasked sibling with the same
// size and place, because a mask would also cut away any glow drawn on the chevron itself.
export const chevronGlow = className => `<span class="mm-chevron-glow ${className}" aria-hidden="true"><i></i></span>`;
export function chevronMark(direction, className) {
  const mark = `<span class="mm-chevron mm-ink-mark ${className}" data-chevron="${direction}" aria-hidden="true"></span>`;
  return direction === 'diagonal' ? chevronGlow(className) + mark : mark;
}

export const readyChevron = () => '<span class="mm-ready-next" aria-hidden="true">'+chevronMark('right','mm-ready-arrow')+'</span>';
