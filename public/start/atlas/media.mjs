// Byte offset and length of the single VP9 key frame in each supplied WebM.
export const frames = {
  e0: [496, 212453],
  e1: [496, 251568],
  e2: [496, 162869],
  e3: [496, 137695],
  e4: [496, 296441],
  e5: [496, 314772],
  e6: [496, 353007],
  e7: [496, 694783],
  e8: [496, 705685],
  e9: [496, 778036],
  e10: [496, 604509],
  e11: [496, 459859],
  e12: [496, 268740],
  e13: [496, 110470],
  e14: [496, 41018],
  e15: [496, 54633],
  g0: [496, 57462],
  g1: [496, 120202],
  g2: [496, 154761],
  g3: [496, 139004],
  g4: [496, 102765],
  g5: [496, 80476],
  g6: [496, 55422],
  g7: [496, 50123],
  g8: [496, 69720],
  g9: [496, 81061],
  g10: [496, 62469],
  g11: [496, 57198],
  g12: [496, 32311],
  g13: [496, 22147],
  g14: [496, 24537],
  g15: [494, 15657],
  g16: [494, 10215],
  g17: [494, 10051],
  g18: [494, 10260],
  g19: [494, 10293],
  g20: [494, 10420],
  g21: [494, 10541],
  g22: [494, 10128]
};

const base = '/start/assets/atlante-xiv/';
export const url = key => base + key + (Object.hasOwn(frames,key) || key === 'wave' || key === 'angle' ? '.webm' : '.webp');
export const layers = ['flare','landing','plan','still','mask0','mask1','mask15',
  ...Array.from({length:9},(_,i) => 'p'+i)];
export const sheets = {
  // columns, cell size in pixels, count, frame interval
  liteg: [5,352,23,1], litee: [4,416,16,1], litea: [6,488,22,6], litew: [6,392,24,1]
};
export const atlasFiles = [...Object.keys(frames), ...Object.keys(sheets), ...layers, 'angle','wave','cover'].map(url);
atlasFiles.push(base+'credits.txt');
