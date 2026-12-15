import * as T from "three";
import {
  Batch,
  lit,
  metal,
  steel,
  navy,
  orange,
  pine,
  tube,
  mat,
} from "./mesh";
import { disc, pool, shade } from "./materials";
import { random, river, width, R } from "./model";
import { Footprint } from "./walk";
const trunk = 0x69513a,
  wood = 0xaf794e,
  green = 0x47744a;
const leaf = new T.IcosahedronGeometry(1, 1).scale(1, 0.54, 1);
const foliage = mat(0xffffff);
const leaves = leaf.getAttribute("position");
const variation = random(673);
const colors = [];
for (let i = 0; i < leaves.count; i += 3) {
  const tone = 0.68 + variation() * 0.46 + leaves.getY(i) * 0.4;
  for (let j = 0; j < 3; j++) colors.push(tone, tone, tone);
}
leaf.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
foliage.vertexColors = true;
const signs = ["MERIDIAN", "ARCADE", "CIVIC", "METRO", "CAFE", "30"].map(
  (label, i) => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = [
      "#1b3546",
      "#b6622c",
      "#29524e",
      "#29537a",
      "#85502c",
      "#94361d",
    ][i];
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = "white";
    ctx.font = "bold 86px Arial";
    ctx.textAlign = "center";
    ctx.fillText(label, 256, 96, 480);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    return new T.MeshBasicMaterial({ map });
  },
);
export type Parcel = Footprint & {
  height: number;
  kind: number;
  round: boolean;
};
export function frontage(b: Batch, p: Parcel, level: number) {
  const { s, y, w, l, height, kind, round } = p;
  const face = s - (Math.sign(s) * w) / 2,
    side = -Math.sign(s);
  const shop = kind === 0;
  const home = height < 10;
  const line = (offset: number) => face + side * offset;
  const span = home ? 7 : Math.min(40, l * 0.7);
  b.place(s, y, 0.05, 0.19, l + 6, w + 6, 0xb5b2a5);
  if (Math.abs(s) <= 110) {
    const gap = Math.abs(face) - 25;
    b.place(
      Math.sign(s) * (25 + gap / 2),
      y,
      0.06,
      0.18,
      shop ? l : 6,
      gap + 0.1,
      0xbdb5a4,
    );
    if (shop) {
      for (let i = -3; i <= 3; i++) {
        b.place(Math.sign(s) * 31, y + i * 14, 0.24, 0.68, 6, 2.4, 0x92857a);
        b.place(
          Math.sign(s) * 31,
          y + i * 14,
          0.88,
          1.2,
          5.6,
          2,
          green,
          undefined,
          pine,
        );
        if (i % 2) tree(b, Math.sign(s) * 31, y + i * 14, 0.9, level);
      }
    }
  }
  b.place(s, y, 0.32, 0.01, l * 1.65, w * 1.65, 0xffffff, shade, disc);
  if (round) return;
  // Sheltered arcade with a recessed doorway and glazing bays.
  b.place(face, y, 0.22, 3.6, span, 1.4, navy);
  for (let j = -Math.floor(span / 6); j <= Math.floor(span / 6); j++) {
    const t = y + j * 3;
    b.place(
      line(0.72),
      t,
      0.25,
      j ? 2.8 : 2.25,
      2.78,
      0.12,
      j ? 0x7798a9 : 0x284352,
    );
    b.place(line(0.87), t + 1.44, 0.24, 3.5, 0.16, 0.42, metal);
    b.place(line(0.8), t, 2.6, 0.08, 2.8, 0.08, steel);
    if (!j) b.place(line(0.83), t, 0.25, 2.35, 0.12, 0.14, metal);
  }
  b.place(line(1.3), y, 3.6, 0.22, span + 1, 3.3, shop ? orange : metal);
  b.place(line(2), y, 3.48, 0.1, span, 0.15, 0xffcf8a, lit);
  b.place(line(2), y, 0.35, 0.01, span + 5, 11, 0xffb867, pool, disc);
  if (!home) {
    b.place(
      line(2.98),
      y,
      3.9,
      1.35,
      6,
      0.15,
      0xffffff,
      signs[kind === 5 ? 2 : shop ? (y % 400 ? 0 : 1) : 4],
    );
    for (let j = -1; j <= 1; j++) {
      b.place(s + j * w * 0.22, y, height + 3, 2, 5, 4, steel);
      b.place(
        s + j * w * 0.22,
        y,
        height + 5,
        0.4,
        3,
        3,
        navy,
        undefined,
        tube,
      );
    }
    if (kind === 1 || (level > 0 && shop))
      for (let z = 7; z < Math.min(62, height); z += 3.6) {
        b.place(line(0.7), y, z, 0.23, span, 1.6, metal);
        b.place(line(1.48), y, z + 0.22, 0.95, span, 0.09, 0x638397);
      }
  }
}
function tree(b: Batch, s: number, y: number, h: number, level: number) {
  const rng = random(Math.floor(y * 133 + s * 23)),
    size = 6 + rng() * 6,
    slim = rng() < 0.27;
  b.place(s, y, h, size * 0.54, 0.32, 0.32, trunk);
  b.place(s + 1, y + 1, 0.32, 0.01, 10, 9, 0xffffff, shade, disc);
  const crown = level > 0 ? leaf : pine;
  for (let k = 0; k < (level === 0 ? 4 : level === 3 ? 10 : 7); k++) {
    let dx = k ? (rng() - 0.5) * (slim ? 1 : 3.2) : 0,
      dy = k ? (rng() - 0.5) * 3.2 : 0;
    const radius = slim ? 2.6 : 3 + rng() * 2;
    b.place(
      s + dx,
      y + dy,
      h + size * (k ? 0.3 + rng() * 0.25 : 0.26),
      size * (slim ? 0.68 : 0.48),
      radius,
      radius,
      [0x497538, 0x376340, 0x6b883d, 0x77954b][Math.floor(rng() * 4)],
      level ? foliage : undefined,
      crown,
    );
    if (level > 0 && k > 0) {
      const x = (R - h - size * 0.43) * Math.cos(s / R),
        z = (R - h - size * 0.43) * Math.sin(s / R);
      b.add(
        x,
        y + dy * 0.34,
        z,
        0.16,
        Math.hypot(dy, size * 0.32),
        0.14,
        trunk,
        s / R,
        undefined,
        undefined,
        Math.atan2(size * 0.32, dy),
      );
    }
  }
}
export function avenue(b: Batch, y: number, level: number) {
  const rng = random(523 + y);
  for (const a of [-1, 1]) {
    b.place(a * 12.2, y, 0.14, 0.16, 199.9, 0.52, 0xc7c8bd);
    b.place(a * 10.85, y, 0.17, 0.025, 199.9, 2.1, 0x467d73);
    for (const lane of [9.6, 11.99])
      b.place(a * lane, y, 0.2, 0.02, 200, 0.12, metal);
    for (let j = -8; j < 8; j++)
      b.place(a * 4.8, y + j * 12, 0.19, 0.025, 5, 0.14, metal);
    for (let j = 0; j < 5; j++) {
      const t = y - 66 + j * 37;
      b.place(a * 13, t, 0.23, 7.35, 0.16, 0.16, steel);
      b.place(a * 12, t, 7.5, 0.13, 0.19, 2.2, steel);
      b.place(a * 10.8, t, 7.4, 0.14, 0.55, 1.35, 0xffe2ac, lit);
      b.place(a * 10.8, t, 0.31, 0.01, 27, 20, 0xffbd79, pool, disc);
      b.place(a * 20, t, 0.23, 0.55, 5.5, 2.7, 0x867d6e);
      tree(b, a * 20, t, 0.77, level);
      b.place(a * 20, t + 1, 0.73, 1, 2.3, 1.8, green, undefined, pine);
      if (level > 0)
        for (let f = 0; f < 8; f++)
          b.place(
            a * (19 + rng() * 2),
            t + 1 + rng(),
            1.37,
            0.2,
            0.24,
            0.22,
            f % 2 ? 0xe69b54 : 0xd9cce2,
            undefined,
            pine,
          );
      b.place(a * 18, t + 5, 0.3, 0.01, 4, 2, 0xffffff, shade, disc);
      b.place(a * 18, t + 5, 0.67, 0.12, 2.4, 0.58, wood);
      for (let z of [-1, 1])
        b.place(a * 18, t + 5 + z, 0.23, 0.44, 0.12, 0.48, steel);
      b.place(a * 18.3, t + 5, 0.73, 0.51, 2.4, 0.09, wood);
      b.place(a * 8, t + 4, 0.19, 0.02, 0.7, 0.7, 0x393c3d, undefined, tube);
    }
    // Bus shelter and stop marker.
    b.place(a * 16, y + 10, 3.22, 0.18, 7, 3.4, navy);
    b.place(a * 17.5, y + 10, 0.23, 3, 7, 0.14, 0x57808c);
    for (let j of [-3, 3])
      b.place(a * 14.6, y + 10 + j, 0.23, 3, 0.12, 0.12, steel);
    b.place(a * 14.25, y + 10, 2.7, 0.54, 2.5, 0.17, 0xffffff, signs[3]);
    b.place(a * 16, y + 10, 0.25, 0.46, 5, 0.51, wood);
    for (let i = 0; i < 6; i++)
      b.place(a * 23, y + 25 + i * 3, 0.23, 1.1, 0.09, 0.09, steel);
    for (let i = 0; i < 2; i++)
      b.place(a * 23, y + 32.5, 0.6 + i * 0.58, 0.08, 15, 0.07, steel);
    if ((y + 15900) % 400 === 0) {
      const crossing = y - 90;
      for (let j = 0; j < 12; j++)
        b.place(a * (j + 0.45), crossing + 13, 0.19, 0.025, 4, 0.54, metal);
      b.place(a * 13, crossing + 15, 0.2, 4.7, 0.18, 0.18, steel);
      b.place(a * 13, crossing + 15, 3.3, 1.35, 0.45, 0.5, 0x20272c);
      for (let k = 0; k < 3; k++)
        b.place(
          a * 13,
          crossing + 15,
          3.48 + k * 0.38,
          0.23,
          0.48,
          0.24,
          k === 0 ? 0x4dda85 : 0x382827,
          lit,
        );
      b.place(a * 13, crossing + 15, 2.2, 0.7, 0.2, 0.85, 0xffffff, signs[5]);
    }
  }
  for (let j = 0; j < 16; j++)
    b.place(0, y + j * 12 - 90, 0.2, 0.03, 6, 0.19, 0xffdc91);
}
export function bank(b: Batch, y: number, level: number) {
  const rng = random(y + 5);
  for (const a of [-1, 1])
    for (let i = 0; i < (level > 1 ? 36 : 15); i++) {
      const t = y + rng() * 200 - 100,
        s = river(t) + a * (width(t) + 6 + rng() * 15);
      if ((t + 16000) % 400 < 22 || Math.abs(t + 3100) < 18) continue;
      b.place(s, t, 0.05, 1 + rng() * 2, 3, 4, 0x807c71, undefined, pine);
      b.place(s + a * 2, t, 0.1, 2, 3, 4, green, undefined, pine);
      if (i % 4 === 0) tree(b, s + a * 4, t, 0, level);
    }
}
