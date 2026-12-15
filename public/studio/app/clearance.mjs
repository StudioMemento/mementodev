// Unsigned distance to the photographed studio's actual render triangles, in metres.
// The disk format stores a quantized, near-first traversal BVH. Both camera modes use the same decoder.
const MAX_DISTANCE = 1.2;
const HEADER_BYTES = 32;
const QBV1 = 0x31564251;

function squaredBoxGap(x, y, z, bounds, offset) {
  const dx = Math.max(bounds[offset] - x, 0, x - bounds[offset + 3]);
  const dy = Math.max(bounds[offset + 1] - y, 0, y - bounds[offset + 4]);
  const dz = Math.max(bounds[offset + 2] - z, 0, z - bounds[offset + 5]);
  return dx * dx + dy * dy + dz * dz;
}

function segmentDistance(x, y, z, ax, ay, az, dx, dy, dz) {
  const lx = x - ax, ly = y - ay, lz = z - az;
  const length = dx * dx + dy * dy + dz * dz;
  const t = length ? Math.max(0, Math.min(1, (lx * dx + ly * dy + lz * dz) / length)) : 0;
  const rx = lx - t * dx, ry = ly - t * dy, rz = lz - t * dz;
  return rx * rx + ry * ry + rz * rz;
}

// Closest point of a triangle, handling edges/features collapsed below the quantization pitch.
function squaredTriangleGap(x, y, z, vertex, triangles, tri) {
  const i = tri * 3, a = triangles[i] * 3, b = triangles[i + 1] * 3, c = triangles[i + 2] * 3;
  const ax = vertex[a], ay = vertex[a + 1], az = vertex[a + 2];
  const bx = vertex[b], by = vertex[b + 1], bz = vertex[b + 2];
  const cx = vertex[c], cy = vertex[c + 1], cz = vertex[c + 2];
  const abx = bx - ax, aby = by - ay, abz = bz - az;
  const acx = cx - ax, acy = cy - ay, acz = cz - az;
  const apx = x - ax, apy = y - ay, apz = z - az;
  const d1 = abx * apx + aby * apy + abz * apz;
  const d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) return apx * apx + apy * apy + apz * apz;

  const bpx = x - bx, bpy = y - by, bpz = z - bz;
  const d3 = abx * bpx + aby * bpy + abz * bpz;
  const d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) return bpx * bpx + bpy * bpy + bpz * bpz;

  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0 && d1 > d3) {
    const t = d1 / (d1 - d3);
    const rx = apx - t * abx, ry = apy - t * aby, rz = apz - t * abz;
    return rx * rx + ry * ry + rz * rz;
  }

  const cpx = x - cx, cpy = y - cy, cpz = z - cz;
  const d5 = abx * cpx + aby * cpy + abz * cpz;
  const d6 = acx * cpx + acy * cpy + acz * cpz;
  if (d6 >= 0 && d5 <= d6) return cpx * cpx + cpy * cpy + cpz * cpz;

  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0 && d2 > d6) {
    const t = d2 / (d2 - d6);
    const rx = apx - t * acx, ry = apy - t * acy, rz = apz - t * acz;
    return rx * rx + ry * ry + rz * rz;
  }

  const va = d3 * d6 - d5 * d4;
  const db = d4 - d3, dc = d5 - d6;
  if (va <= 0 && db >= 0 && dc >= 0 && db + dc > 0) {
    const t = db / (db + dc);
    const rx = bpx - t * (cx - bx), ry = bpy - t * (cy - by), rz = bpz - t * (cz - bz);
    return rx * rx + ry * ry + rz * rz;
  }

  const area = va + vb + vc;
  if (area <= 0) {
    return Math.min(
      segmentDistance(x, y, z, ax, ay, az, abx, aby, abz),
      segmentDistance(x, y, z, ax, ay, az, acx, acy, acz),
      segmentDistance(x, y, z, bx, by, bz, cx - bx, cy - by, cz - bz),
    );
  }
  const v = vb / area, w = vc / area;
  const rx = apx - v * abx - w * acx;
  const ry = apy - v * aby - w * acy;
  const rz = apz - v * abz - w * acz;
  return rx * rx + ry * ry + rz * rz;
}

export function decodeClearance(buffer) {
  if (!(buffer instanceof ArrayBuffer) || buffer.byteLength < HEADER_BYTES) {
    throw Error('Mesh di collisione incompleta');
  }
  const h = new Uint32Array(buffer, 0, 8);
  const [, vertexCount, triangleCount, nodeCount, indexBytes, depth, unitMicrometres] = h;
  const nodeBytes = nodeCount * 16;
  const vertexOffset = HEADER_BYTES + nodeBytes;
  const indexOffset = vertexOffset + vertexCount * 6;
  if (h[0] !== QBV1 || !nodeCount || !vertexCount || !triangleCount || depth > 80 ||
      !unitMicrometres || indexOffset + indexBytes !== buffer.byteLength) {
    throw Error('Formato della mesh di collisione non valido');
  }




  // Decode into a private array so opening the same asset twice is safe.
  const deltas = new Int16Array(buffer, vertexOffset, vertexCount * 3);
  const vertex = new Int16Array(deltas.length);
  const axis = [0, 0, 0];
  for (let i = 0; i < vertex.length; i++) {
    axis[i % 3] += deltas[i];
    vertex[i] = axis[i % 3];
  }
  const packed = new Uint8Array(buffer, indexOffset, indexBytes);
  const triangles = new Uint32Array(triangleCount * 3);
  let byte = 0, previous = 0;
  for (let i = 0; i < triangles.length; i++) {
    let v = 0, shift = 0, b;
    do {
      if (byte >= packed.length || shift > 28) throw Error('Indici di collisione incompleti');
      b = packed[byte++];
      v |= (b & 127) << shift;
      shift += 7;
    } while (b & 128);
    previous += (v >>> 1) ^ -(v & 1);
    if (previous < 0 || previous >= vertexCount) throw Error('Indice di collisione fuori intervallo');
    triangles[i] = previous;
  }
  if (byte !== packed.length) throw Error('Indici di collisione non validi');

  return {header: buffer.slice(0, HEADER_BYTES + nodeBytes), vertex, triangles, depth, unit: unitMicrometres * 1e-6};
}

export function readClearance(buffer) { return clearanceQuery(decodeClearance(buffer)); }

export function clearanceQuery({header, vertex, triangles, depth, unit}) {
  const maxSquared = (MAX_DISTANCE / unit) ** 2;
  const bounds = new Int16Array(header, HEADER_BYTES);
  const nodes = new Uint32Array(header, HEADER_BYTES);
  const stack = new Uint32Array(depth + 3);
  const gaps = new Float64Array(depth + 3);
  let seed = -1;
  return {
    distance(px, py, pz) {
      const x = px / unit, y = py / unit, z = pz / unit;
      if (squaredBoxGap(x, y, z, bounds, 0) >= maxSquared) return MAX_DISTANCE;
      let best = maxSquared, nearest = -1;
      if (seed >= 0) {
        const d = squaredTriangleGap(x, y, z, vertex, triangles, seed);
        if (d < best) { best = d; nearest = seed; }
      }
      let top = 1;
      stack[0] = 0;
      gaps[0] = 0;
      while (top) {
        const at = --top;
        if (gaps[at] >= best) continue;
        const id = stack[at], desc = nodes[id * 4 + 3], count = desc & 31;
        if (count) {
          const start = desc >>> 5;
          for (let j = start; j < start + count; j++) {
            const d = squaredTriangleGap(x, y, z, vertex, triangles, j);
            if (d < best) { best = d; nearest = j; }
          }
        } else {
          const left = id + 1, right = desc >>> 5;
          const dl = squaredBoxGap(x, y, z, bounds, left * 8);
          const dr = squaredBoxGap(x, y, z, bounds, right * 8);
          if (dl < dr) {
            if (dr < best) { stack[top] = right; gaps[top++] = dr; }
            if (dl < best) { stack[top] = left; gaps[top++] = dl; }
          } else {
            if (dl < best) { stack[top] = left; gaps[top++] = dl; }
            if (dr < best) { stack[top] = right; gaps[top++] = dr; }
          }
        }
      }
      if (nearest < 0) return MAX_DISTANCE;
      seed = nearest;
      return Math.sqrt(best) * unit;
    },
  };
}
