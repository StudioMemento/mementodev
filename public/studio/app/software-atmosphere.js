import { noiseTile, windAt, integrateFog } from './fog-banks.mjs';
const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
function smooth(lo, hi, x) { const f = clamp((x - lo) / (hi - lo)); return f * f * (3 - 2 * f); }
const square = x => x * x;
// The WASM renderer stores (1 - eye-space distance)/(base + slope*distance), and clears
// with -1e9. Its RGBA is straight-alpha ImageData. Both can be reused without readback.
function sceneDistance(raw, frame) {
    if (raw < -1e8)
        return 145;
    const denom = 1 + frame.slope * raw;
    return denom > 1e-8 ? clamp((1 - frame.base * raw) / denom, 0.035, 145) : 145;
}
function orbitFog(rgba,p,grey,alpha){
    const t=.12+.77*smooth(.03,.46,grey/255), a=255*alpha;
    blend(rgba,p,grey*(.71+.29*t)+a*(.067-.048*t),grey*(.63-.134*t)+a*(.098-.054*t),
        grey*(.54-.321*t)+a*(.119-.056*t),.998*alpha);
}
function blend(rgba, p, red, green, blue, a) {
    if (rgba[p + 3] === 0) {
        const inverse = 1 / a;
        rgba[p] = red * inverse;
        rgba[p + 1] = green * inverse;
        rgba[p + 2] = blue * inverse;
        rgba[p + 3] = 255 * a;
        return;
    }
    const inv = 1 - a;
    if (rgba[p + 3] === 255) {
        rgba[p] = red + inv * rgba[p];
        rgba[p + 1] = green + inv * rgba[p + 1];
        rgba[p + 2] = blue + inv * rgba[p + 2];
        return;
    }
    const under = inv * rgba[p + 3] / 255, out = under + a;
    if (out < 0.0001)
        return;
    rgba[p] = (red + under * rgba[p]) / out;
    rgba[p + 1] = (green + under * rgba[p + 1]) / out;
    rgba[p + 2] = (blue + under * rgba[p + 2]) / out;
    rgba[p + 3] = 255 * out;
}
function eye(frame) {
    return [0, 1, 2].map(i => frame.right[i] * frame.offset[0] + frame.up[i] * frame.offset[1] + frame.back[i] * frame.eyeDepth);
}
function drawCoffee(frame, rgba, depth, origin, eyeWorld, seed, time) {
    const { w, h, right, up, back, base, slope } = frame, height = seed ? 0.178 : 0.165, half = .0605;
    const cx = origin[0], cy = origin[1] + .001, cz = origin[2];
    let xMin = w, xMax = 0, yMin = h, yMax = 0;
    for (const x of [-half, half])
        for (const y of [0, height]) {
            const px = cx + x * right[0] - eyeWorld[0], py = cy + y - eyeWorld[1], pz = cz + x * right[2] - eyeWorld[2];
            const d = -(px * back[0] + py * back[1] + pz * back[2]);
            if (d <= .035)
                return;
            const lens = base + slope * d;
            const sx = w * .5 + h * .5 * (px * right[0] + py * right[1] + pz * right[2]) / lens;
            const sy = h * .5 - h * .5 * (px * up[0] + py * up[1] + pz * up[2]) / lens;
            xMin = Math.min(xMin, sx);
            xMax = Math.max(xMax, sx);
            yMin = Math.min(yMin, sy);
            yMax = Math.max(yMax, sy);
        }
    xMin = Math.max(0, Math.floor(xMin));
    xMax = Math.min(w - 1, Math.ceil(xMax));
    yMin = Math.max(0, Math.floor(yMin));
    yMax = Math.min(h - 1, Math.ceil(yMax));
    const horizontalNormalX = -right[2], horizontalNormalZ = right[0];
    const plane = horizontalNormalX * (cx - eyeWorld[0]) + horizontalNormalZ * (cz - eyeWorld[2]);
    const t = 2 * Math.PI * (time % 5.0) / 5.0 + 1.87 * seed;
    const xPixel = 1 / Math.max(1, (xMax - xMin) * .5);
    for (let y = yMin; y <= yMax; y++)
        for (let x = xMin; x <= xMax; x++) {
            const u = (2 * (x + .5) - w) / h, v = (h - 2 * (y + .5)) / h;
            const xx = u * right[0] + v * up[0], yy = u * right[1] + v * up[1], zz = u * right[2] + v * up[2];
            const normal = horizontalNormalX * xx + horizontalNormalZ * zz;
            const den = slope * normal - horizontalNormalX * back[0] - horizontalNormalZ * back[2];
            if (Math.abs(den) < 1e-5)
                continue;
            const d = (plane - base * normal) / den;
            if (d < .035)
                continue;
            const lens = base + slope * d, idx = y * w + x;
            if ((1 - d) / lens < depth[idx] - .00005)
                continue;
            const wx = eyeWorld[0] + lens * xx - d * back[0] - cx, wz = eyeWorld[2] + lens * zz - d * back[2] - cz;
            const fy = (eyeWorld[1] + lens * yy - d * back[1] - cy) / height, fx = (wx * right[0] + wz * right[2]) / half;
            if (fy < 0 || fy > 1 || Math.abs(fx) > 1)
                continue;
            const flow = 10.1 * fy - t + seed;
            const sway = (.035 + .36 * fy) * Math.sin(flow + 1.58 * Math.sin(3.4 * fy - t)) + (.015 + .105 * fy) * Math.sin(18.9 * fy + 2 * t) + .11 * fy;
            const twist = Math.cos(13.7 * fy - 2 * t + .5), width = .032 + .09 * fy + .015 * (1 - fy) * (.5 + .5 * twist);
            const fw = Math.sqrt(width * width + square(Math.max(.008, xPixel * .52)));
            const primary = Math.exp(-.75 * square((fx - sway - .072 * twist) / fw));
            const secondary = Math.exp(-1.32 * square((fx - sway + (.11 + .064 * fy) * twist) / fw));
            const alpha = (primary * .275 + secondary * .165) * smooth(.005, .115, fy) * (1 - smooth(.52, 1, fy)) * (.79 + .21 * Math.sin(13.7 * fy - 2 * t + .55 * Math.sin(flow))) * width / fw;
            if (alpha > .003)
                blend(rgba, idx * 4, alpha * 204, alpha * 198.9, alpha * 187.43, alpha);
        }
}
export function createSoftwareAtmosphere(cups = []) {
    let firstRow = 0, field = null, grid = null, cacheKey = '', cols = 0, rows = 0, xCell = null, xFrac = null, yCell = null, yFrac = null;
    const sample = new Float32Array(2);
    function updateGrid(frame, depth, eyeWorld, time) {
        const { w, h, right, up, back, base, slope } = frame;
        const width = Math.min(214, Math.max(64, Math.round(w / 6))), height = Math.min(143, Math.max(44, Math.round(h / 6)));
        const sizeChanged = width !== cols || height !== rows || xCell?.length !== w || yCell?.length !== h;
        if (sizeChanged) {
            cols = width;
            rows = height;
            grid = new Float32Array(cols * rows * 3);
            xCell = new Uint16Array(w);
            xFrac = new Float32Array(w);
            yCell = new Uint16Array(h);
            yFrac = new Float32Array(h);
            for (let x = 0; x < w; x++) {
                const f = x / (w - 1) * (cols - 1), k = Math.min(cols - 2, Math.floor(f));
                xCell[x] = k;
                xFrac[x] = f - k;
            }
            for (let y = 0; y < h; y++) {
                const f = y / (h - 1) * (rows - 1), k = Math.min(rows - 2, Math.floor(f));
                yCell[y] = k;
                yFrac[y] = f - k;
            }
        }
        const key = [w, h, base, slope, ...back, ...right, ...frame.offset, frame.eyeDepth, frame.reduced, Math.floor(time * 12)].join('/');
        if (!sizeChanged && key === cacheKey)
            return;
        cacheKey = key;
        field ??= noiseTile();
        const wind=windAt(time);
        firstRow = rows;
        let p = 0;
        for (let row = 0; row < rows; row++) {
            const sy = Math.round(row * (h - 1) / (rows - 1)), v = (h - 2 * (sy + .5)) / h;
            for (let col = 0; col < cols; col++, p += 3) {
                const sx = Math.round(col * (w - 1) / (cols - 1)), u = (2 * (sx + .5) - w) / h;
                const x = u * right[0] + v * up[0], y = u * right[1] + v * up[1], z = u * right[2] + v * up[2];
                const ox = eyeWorld[0] + base * x, oy = eyeWorld[1] + base * y, oz = eyeWorld[2] + base * z;
                const dx = slope * x - back[0], dy = slope * y - back[1], dz = slope * z - back[2];
                const end = sceneDistance(depth[sy * w + sx], frame);
                integrateFog(ox,oy,oz,dx,dy,dz,end,wind,field,sample);
                grid[p] = sample[0];
                grid[p + 1] = sample[1] * 255;
                grid[p + 2] = end;
                if (sample[0] >= .0004 && row < firstRow) firstRow = row;
            }
        }
    }
    return {
        draw(frame, rgba, depth) {
            if (!frame || frame.w < 2 || frame.h < 2 || !rgba || !depth)
                return;
            const origin = eye(frame), time = frame.reduced ? 1.35 : frame.seconds;
            if (!frame.inside) {
                updateGrid(frame, depth, origin, time);
                const { w, h } = frame;
                // Clear rows need no per-pixel interpolation. Retain one row
                // of support for bilinear reconstruction at the upper boundary.
                const top = Math.floor(Math.max(0, firstRow-1) * (h-1) / (rows-1));
                for (let y = top; y < h; y++) {
                    const row = yCell[y] * cols, fy = yFrac[y];
                    for (let x = 0; x < w; x++) {
                        const i = row + xCell[x], a = i * 3, b = a + 3, c = a + cols * 3, d = c + 3;
                        if (grid[a] + grid[b] + grid[c] + grid[d] < .002)
                            continue;
                        const p = y * w + x, end = sceneDistance(depth[p], frame), fx = xFrac[x];
                        if(end<145){
                            const screenY=((2*(x+.5)-w)*frame.right[1]+(h-2*(y+.5))*frame.up[1])/h;
                            const startY=origin[1]+frame.base*screenY;
                            if(Math.min(startY,startY+end*(frame.slope*screenY-frame.back[1]))>=-.10) continue;
                        }
                        if(end===145 && grid[a+2]===145 && grid[b+2]===145 && grid[c+2]===145 && grid[d+2]===145){
                            // All four samples end at open sky. The depth-kernel weights are exactly one.
                            const upper=grid[a]+fx*(grid[b]-grid[a]),lower=grid[c]+fx*(grid[d]-grid[c]);
                            const alpha=upper+fy*(lower-upper);
                            if(alpha>=.0009){
                                const u=grid[a+1]+fx*(grid[b+1]-grid[a+1]),l=grid[c+1]+fx*(grid[d+1]-grid[c+1]);
                                const grey=u+fy*(l-u);
                                orbitFog(rgba,p*4,grey,alpha);
                            }
                            continue;
                        }
                        // Depth-aware interpolation prevents a background wisp bleeding across a room silhouette.
                        const wa = (1 - fx) * (1 - fy) / (1 + square(2.4 * (grid[a + 2] - end)));
                        const wb = fx * (1 - fy) / (1 + square(2.4 * (grid[b + 2] - end)));
                        const wc = (1 - fx) * fy / (1 + square(2.4 * (grid[c + 2] - end)));
                        const wd = fx * fy / (1 + square(2.4 * (grid[d + 2] - end)));
                        const sum = wa + wb + wc + wd;
                        if (sum < .004)
                            continue;
                        const alpha = (wa * grid[a] + wb * grid[b] + wc * grid[c] + wd * grid[d]) / sum;
                        if (alpha < .0009)
                            continue;
                        const grey = (wa * grid[a + 1] + wb * grid[b + 1] + wc * grid[c + 1] + wd * grid[d + 1]) / sum;
                        orbitFog(rgba,p*4,grey,alpha);
                    }
                }
            }
            for (let i = 0; i < Math.min(2, cups.length); i++)
                drawCoffee(frame, rgba, depth, cups[i], origin, i, time);
        },
        dispose() { field = grid = xCell = xFrac = yCell = yFrac = null; cacheKey = ''; },
    };
}
