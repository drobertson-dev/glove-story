// Small helpers for laying out level data.

// n garibs evenly spaced from a to b (inclusive)
export const line = (a, b, n) => Array.from({ length: n }, (_, i) => {
  const t = n === 1 ? 0.5 : i / (n - 1);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
});

// n garibs in a flat circle
export const ring = (cx, y, cz, r, n, a0 = 0) => Array.from({ length: n }, (_, i) => {
  const a = a0 + (i / n) * Math.PI * 2;
  return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
});

// a wall of crates standing on height y, `cols` wide along the x or z axis
export const crateWall = ({ x, y, z, along = 'x', cols = 3, rows = 6, size = 0.85 }) => {
  const out = [];
  for (let c = 0; c < cols; c++) {
    const off = (c - (cols - 1) / 2) * size;
    for (let k = 0; k < rows; k++) {
      out.push({ x: along === 'x' ? x + off : x, y: y + size / 2 + k * size, z: along === 'z' ? z + off : z, size });
    }
  }
  return out;
};
