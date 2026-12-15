import { Vector3 } from "three";
export const config = {
  seed: 1976,
  radius: 4000,
  length: 32000,
  spacing: 22400,
  g: 9.80665,
  population: 1000000,
  chunk: 2000,
  trees: 150,
  walk: 1.5,
  sprint: 6.5,
  eye: 1.7,
};
export const R = config.radius,
  L = config.length,
  W = (Math.PI * R) / 3,
  omega = Math.sqrt(config.g / R),
  period = (2 * Math.PI) / omega;
export const gravity = (r: number) => omega ** 2 * r;
export const spin = (seconds: number, id: number) =>
  seconds * omega * (id ? -1 : 1);
export const point = (s: number, y: number, h = 0) =>
  new Vector3((R - h) * Math.cos(s / R), y, (R - h) * Math.sin(s / R));
export const surface = (p: Vector3) => ({
  s: R * Math.atan2(p.z, p.x),
  y: p.y,
  h: R - Math.hypot(p.x, p.z),
});
export function random(seed = config.seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export const clamp = (x: number, a: number, b: number) =>
  Math.max(a, Math.min(b, x));
export const light = (hour: number) =>
  clamp(0.5 + 2 * Math.sin(((hour - 6) * Math.PI) / 12), 0, 1);
export const river = (y: number) =>
  1000 +
  120 * Math.sin(y / 700) +
  32 * Math.sin(y / 213) +
  14 * Math.cos(y / 91);
export const width = (y: number) =>
  75 + 250 * Math.exp(-((y + 3000) ** 2) / 500000);
export function terrain(s: number, y: number) {
  return (
    (90 + 9 * Math.sin(y / 151)) *
    clamp((Math.abs(s) - 1500) / 500, 0, 1) ** 2 *
    (1 + Math.sin(y / 480) * Math.cos(s / 180))
  );
}
// 0 downtown, 1 residential, 2 fields, 3 reserve, 4 industry, 5 civic
export const district = (i: number, k: number) =>
  [4, 2, 2, 1, 5, 1, 3, 1, 0, 0, 5, 1, 2, 3, 2, 4][(i + 5 * k) % 16];
// Match the same diagonal and samples as the terrain triangle grid.
export function floorAt(s: number, y: number) {
  const ds = W / 112,
    dy = 125;
  const x = (s + W / 2) / ds,
    z = (y + 16000) / dy;
  const u = x - Math.floor(x),
    v = z - Math.floor(z);
  const a = s - u * ds,
    b = y - v * dy;
  const hill =
    terrain(a, b) * (1 - Math.max(u, v)) +
    terrain(a + ds, b + dy) * Math.min(u, v) +
    terrain(a + ds, b) * Math.max(0, u - v) +
    terrain(a, b + dy) * Math.max(0, v - u);
  return Math.max(
    hill,
    Math.abs(s - river(y)) < width(y) ? 1 : 0.32,
    (y + 16000) % 400 < 21 && Math.abs(s) < 1475
      ? Math.min(0.95, 0.28 + Math.max(0, Math.abs(s) - 320) * 0.003)
      : 0,
  );
}
export function stationFloor(s: number, y: number) {
  const distance = Math.abs(((y + 18500) % 6000) - 3000);
  return Math.abs(s + 146) < 41 && distance < 175 ? 17.2 : floorAt(s, y);
}
export function valleyY(index: number, y: number, valley: number) {
  if (index >= 7 || index === 4) return y;
  // Choose the matching district in the other valley, preserving block offset.
  return ((y + 48000 - valley * 10000) % 32000) - 16000;
}
