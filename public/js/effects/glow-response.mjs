// Shared response for the Home deck, horizontal sliders and stationary panels.
export const GLOW = {
  radius:380,     // size of the lit spot along the rim
  fall:430,       // distance over which the light fades from the rim
  hint:300,       // a card starts to glow before the pointer reaches it
  floor:.34       // the lit rim never drops below this while the pointer is on the card
};
const curve = gap => Math.exp(-((Math.max(0, gap) / GLOW.fall) ** 1.6));
// Inside the card: full strength with a curved falloff from the nearest rim.
// Outside: proximity grows non-linearly as the pointer approaches.
export function rimLevel({inside, gap}) {
  if (inside) return Math.max(GLOW.floor, curve(gap));
  if (gap >= GLOW.hint) return 0;
  return .7 * (1 - gap / GLOW.hint) ** 2.2 * curve(gap);
}
// A slow irregular shimmer, the same on every rim.
export function shimmer(seconds, seed = 0) {
  const t = seconds + seed;
  return .86 + .09 * Math.sin(t * 2.3) + .05 * Math.sin(t * 5.7 + 1.3);
}
