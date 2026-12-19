// In the rail's coordinate system one unit is the active card's width (height on Home).
export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const CAMERA = 2.45;
export const EDGE = 3;

function smooth(value) {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}
export function deckGeometry(size, room, compact = false) {
  const space = Math.max(0, (room / size - 1) / 2);
  const gutter = Math.min(space, compact ? .94 : 1.3);
  // In the three-card layout the first neighbour spans the whole available
  // gutter. Keep a slight tilt even on a wide row of small thumbnails.
  const bend = compact ? Math.min(.9 * gutter, 1 - gutter) : .07 * gutter;
  const slope = compact ? gutter + bend : .645 * gutter;
  return {
    size, gutter, slope, bend, compact, edge:compact ? 2 : EDGE, camera:CAMERA * size,
    stride:size * clamp(.68 + .21 * Math.min(space, 1.3), .70, .90)
  };
}

// Project the outside hinge. Beyond the compact gutter the outgoing face
// continues along the same tangent until it disappears into the mask.
export function outerEdge(distance, {gutter, slope, bend, compact}) {
  if (compact && distance > 1) return .5 + gutter + (slope - 2 * bend) * (distance - 1);
  return .5 + distance * (slope - bend * distance);
}
export function deckPose(distance, geometry) {
  const d = Math.abs(distance), sign = distance < 0 ? -1 : 1;
  const outer = outerEdge(d, geometry);
  const slope = geometry.slope;
  // The two centre faces meet along one moving seam. Farther out, each inner
  // edge follows the preceding hinge. Both curves have the same tangent at d=1.
  const inner = d <= 1 ? -.5 + slope * d + (1 - slope) * smooth(d) : outerEdge(d - 1, geometry);
  const width = clamp(outer - inner, 0, 1);
  // For a unit-width face pivoting into the screen: width = cos(a) / (1 + sin(a)/CAMERA).
  const k = width / CAMERA;
  const angle = Math.acos(clamp(width / Math.hypot(1, k), -1, 1)) - Math.atan(k);
  return {
    span:width, sign, hinge:sign * outer * geometry.size, tilt:sign * angle * 180 / Math.PI,
    focus:1 - smooth(d),
    // At a half step both inner edges carry some contact shadow.
    shadow:smooth(d)
  };
}
export function deckTransform(pose, geometry, vertical) {
  const axis = vertical ? 'Y' : 'X';
  const tilt = vertical ? pose.tilt : -pose.tilt;
  return 'translate3d(-50%,-50%,0) translate' + axis + '(' + pose.hinge.toFixed(3) + 'px) perspective(' +
    geometry.camera.toFixed(2) + 'px) rotate' + (vertical ? 'X' : 'Y') + '(' + tilt.toFixed(4) +
    'deg) translate' + axis + '(' + (-50 * pose.sign) + '%)';
}

// A composited video or masked image can flatten at steep angles on touch.
// Project the two hinges into the plane of the screen, as on Home. Preserve
// the face's own corner cuts and give the glow extra room on the front face.
export function horizontalFold(card, pose, geometry, height) {
  const centre = pose.hinge - pose.sign * geometry.size * pose.span / 2;
  const depth = Math.sin(Math.abs(pose.tilt) * Math.PI / 180) / CAMERA;
  const rise = .5 * height * depth / (1 + depth);
  const buffer = 54 * smooth((pose.focus - .58) / .42);
  const left = (pose.sign < 0 ? 0 : rise) - buffer;
  const right = (pose.sign < 0 ? rise : 0) - buffer;
  const x0 = (-buffer).toFixed(2), x1 = (geometry.size + buffer).toFixed(2);
  card.style.clipPath = `polygon(${x0}px ${left.toFixed(2)}px, ${x1}px ${right.toFixed(2)}px, ${x1}px ${(height-right).toFixed(2)}px, ${x0}px ${(height-left).toFixed(2)}px)`;
  return 'translate3d(-50%,-50%,0) translateX('+centre.toFixed(3)+'px) scaleX('+pose.span.toFixed(6)+')';
}
