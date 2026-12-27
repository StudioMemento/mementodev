// Milestones and logarithmic camera path from Memento Atlante XIV.
export const names = [
  ["Via Lattea", "Milky Way"],
  ["Braccio di Orione", "Orion Spur"],
  ["Sistema Solare", "Solar System"],
  ["Terra", "Earth"],
  ["Europa", "Europe"],
  ["Italia", "Italy"],
  ["Friuli Venezia Giulia", "Friuli Venezia Giulia"],
  ["Provincia di Pordenone", "Province of Pordenone"],
  ["Maniago", "Maniago"],
  ["Piazza Trento", "Piazza Trento"],
  ["Piazza Trento 12", "Piazza Trento 12"],
  ["Studio Memento", "Memento Studio"]
];

export const duration = 32;
const logWidths = [283920000,10647000,507000,19500,5860,2840,213,106,1.26,.089,.0097,.00236].map(Math.log);
export const speed = (logWidths[0] - logWidths.at(-1)) / duration;
export const stops = logWidths.map(w => (logWidths[0] - w) / speed);
export const clamp = (v,lo=0,hi=1) => Math.max(lo,Math.min(v,hi));
export function smooth(start,end,value) {
  const x = clamp((value - start)/(end - start));
  return x*x*(3-2*x);
}
export function camera(time) {
  let index = 0;
  while (index < stops.length - 2 && time > stops[index + 1]) index++;
  const progress = clamp((time - stops[index]) / (stops[index + 1] - stops[index]));
  const log = logWidths[0] - time * speed;
  return {time,log,km:Math.exp(log),q:index + progress};
}
