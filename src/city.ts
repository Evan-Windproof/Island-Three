import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as T from "three";
import {
  config,
  point,
  R,
  W,
  terrain,
  width,
  river,
  district,
  random,
} from "./model";
import {
  Batch,
  city,
  grass,
  farm,
  mat,
  strip,
  group,
  metal,
  steel,
  orange,
  navy,
  pine,
  tube,
  lit,
  box,
} from "./mesh";
import { layer } from "./orbit";
const water = mat(0x3694b3),
  asphalt = mat(0x48505a),
  rail = mat(0xd6d6d1),
  wall = mat(0xa6afa3);
water.roughness = 0.21;
type Tile = {
  parent: T.Group;
  center: T.Vector3;
  i: number;
  k: number;
  id: number;
  distant: T.Group;
  detail?: T.Group;
};
const valleys: {
  id: number;
  sector: T.Group;
  proxy: T.Mesh;
  track: T.Group;
}[] = [];
const tiles: Tile[] = [],
  traffic: { node: T.Group; s: number; v: number; t: number; lift: boolean }[] =
    [];
function populate(tile: Tile, fine: boolean) {
  let { parent, i, k, id } = tile,
    y0 = i * 2000 - 16000,
    d = district(i, k),
    rand = random(config.seed + id * 500 + i + 32 * k),
    b = new Batch(),
    low = new Batch();
  let g = fine ? (tile.detail = group(parent)) : parent;
  // Keep fine geometry on a separate stream so activation never relocates landmarks.
  for (let row = 0; row < 10; row++) {
    let y = y0 + row * 200 + 100;
    for (let col = -7; col <= 6; col++) {
      let s = col * 200 + 100;
      if (Math.abs(s - river(y)) < width(y) + 125 || s === -100) continue;
      let park = d === 3 || rand() < 0.12;
      if (park) {
        for (let n = 0; n < 6; n++) {
          let a = s + rand() * 154 - 77,
            j = y + rand() * 150 - 75,
            h = 12 + rand() * 32;
          let green = rand() < 0.5 ? 0x275b3a : 0x42713b;
          if (!fine)
            b.place(a, j, 0, h, h * 0.65, h * 0.65, green, undefined, pine);
        }
        continue;
      }
      if (d === 2) {
        if (fine) continue;
        low.place(s, y, 1, 1, 183, 175, 0x98a857);
        if (row % 4 === 3) {
          for (let r = -2; r <= 2; r++)
            for (let q = -2; q <= 2; q++)
              b.place(
                s + r * 32,
                y + q * 32,
                0,
                15,
                16,
                16,
                0x486e35,
                undefined,
                pine,
              );
        } else if (row % 4 !== 1) b.place(s, y, 1, 1, 183, 175, 0xffffff, farm);
        else
          for (let j = -1; j <= 1; j++) {
            b.place(s + j * 54, y, 0, 18, 149, 45, 0xc9ecdf);
            b.place(s + j * 54, y, 18, 4, 142, 41, 0x91c9c1);
          }
        continue;
      }
      let tall = d === 0 || (d === 1 && rand() < 0.25),
        h = tall
          ? 60 + rand() ** 2 * (d ? 94 : 330)
          : d === 1
            ? 11 + rand() * 15
            : 28 + rand() * 40;
      let w = tall ? 48 + rand() * 45 : 118,
        l = tall ? 64 : 109,
        round = rand() < 0.15,
        shade = [0xe9eef0, 0xeecfad, 0xb2cad1, 0xfff9e9][
          Math.floor(rand() * 4)
        ];
      let shape = round ? tube : undefined;
      if (d === 1 && !tall && col % 2 === 0) {
        if (!fine) {
          low.place(s, y, 0, 9, 98, 110, 0xc17555);
          for (let a of [-1, 1])
            for (let j of [-1, 0, 1]) {
              b.place(s + j * 48, y + a * 46, 0, 8, 30, 28, shade, city);
              b.place(
                s + j * 48,
                y + a * 46,
                8,
                8,
                46,
                45,
                0xb96148,
                undefined,
                pine,
              );
            }
        }
        continue;
      }
      if (!fine) {
        low.place(s, y, 0, h, l, w, shade);
        b.place(s, y, 0, h, l, w, shade, city, shape);
        b.place(
          s,
          y,
          h,
          3,
          l + 3,
          w + 3,
          d === 1 ? 0xb96345 : steel,
          undefined,
          shape,
        );
        if (tall) b.place(s, y, h + 3, 14, l * 0.6, w * 0.65, metal);
        if (d === 4)
          for (let a of [-1, 1])
            b.place(s + a * 26, y + 73, 0, 58, 32, 32, metal, undefined, tube);
        if (d === 5 && row % 3 === 0) {
          b.place(s, y, h + 4, 2, 50, 12, 0xef482e);
          b.place(s, y, h + 4, 2, 12, 50, 0xef482e);
        }
      } else {
        if (!round) {
          for (let side of [-1, 1])
            for (let j = -2; j <= 2; j++) {
              b.place(
                s + side * (w / 2 + 6.2),
                y + j * 11,
                0.3,
                4,
                8,
                0.6,
                0xd1b58d,
                lit,
              );
            }
          for (let z = 9; z < h; z += 22)
            b.place(s, y, z, 1.4, l + 5, w + 5, metal);
          b.place(s, y, 0, 7, l + 14, w + 12, navy);
          b.place(s, y, 5, 1, l + 16, w + 14, orange);
        }
        for (let a of [-1, 1]) {
          b.place(s + a * 79, y, 0, 3, 1, 1, steel);
          b.place(s + a * 79, y, 3, 5, 6, 6, 0x467c3e, undefined, pine);
          b.place(s + a * 74, y + 11, 0, 0.65, 3, 0.75, 0xb38455);
        }
      }
    }
    if (fine) {
      for (let a of [-1, 1])
        for (let j = 0; j < 5; j++) {
          let t = y + j * 40 - 80;
          b.place(a * 14, t, 0, 8, 0.24, 0.24, steel);
          b.place(a * 13, t, 8, 0.4, 1, 3, 0xffffff, lit);
          b.place(a * 18, t, 0, 4, 0.6, 0.6, steel);
          for (let tier = 0; tier < 3; tier++)
            b.place(
              a * 18,
              t,
              4 + tier * 2.6,
              6,
              9 - 2 * tier,
              9 - 2 * tier,
              [0x356238, 0x457339, 0x5c833b][tier],
              undefined,
              pine,
            );
          b.place(a * 11.5, t, 0.21, 0.1, 40, 0.3, metal);
          b.place(a * 17, t + 11, 0.25, 1.1, 0.55, 0.42, a < 0 ? navy : orange);
          b.place(
            a * 17,
            t + 11,
            1.35,
            0.36,
            0.32,
            0.32,
            0xc49071,
            undefined,
            tube,
          );
          b.place(0, t, 0.25, 0.05, 15, 0.35, metal);
        }
    }
  }
  if (!fine) {
    for (let n = 0; n < config.trees; n++) {
      let s = (rand() < 0.5 ? -1 : 1) * (1510 + rand() * 548),
        y = y0 + rand() * 2000;
      b.place(
        s,
        y,
        terrain(s, y) - 2,
        22 + rand() * 26,
        21,
        21,
        0x325f34,
        undefined,
        pine,
      );
    }
    for (let n = 0; n < 20; n++)
      b.place(-146, y0 + n * 100, 0, 15, 6, 9, steel);
    if (i % 3 === 0) {
      b.place(-146, y0 + 500, 14, 3, 350, 82, metal);
      for (let a of [-1, 1]) {
        b.place(-146 + a * 28, y0 + 500, 27, 3, 325, 33, 0x65adbc);
        for (let j = -3; j <= 3; j++)
          b.place(-146 + a * 35, y0 + 500 + j * 45, 16, 12, 2, 2, orange);
      }
      b.place(-79, y0 + 500, 0, 16, 35, 55, steel);
    }
  }
  if (!fine) low.finish(tile.distant);
  b.finish(g);
}
export function cityscape(parent: T.Group, id: number) {
  const land = layer(parent, "land"),
    transport = layer(parent, "transport");
  for (let k = 0; k < 3; k++) {
    let a = 2 * k * W,
      root = group(land),
      sector = group(root);
    // From orbit only a broad patch of land can be resolved through the glazing.
    const proxy = strip(root, grass, 0, W, -16000, 16000, 0, 24, 1, 6);
    proxy.rotation.y = -a / R;
    sector.rotation.y = -a / R;
    strip(sector, grass, 0, W, -16000, 16000, terrain, 112, 256, 6);
    strip(
      sector,
      water,
      river,
      (y) => width(y) * 2,
      -16000,
      16000,
      0.64,
      10,
      256,
    );
    for (let n = -7; n <= 7; n++) {
      let s = n * 200;
      if (s > 600 && s <= 1200) continue;
      strip(sector, asphalt, s, n ? 12 : 24, -16000, 16000, 0.16, 2);
      if (!n)
        for (let j of [-1, 1])
          strip(sector, wall, j * 19, 13, -16000, 16000, 0.22, 2);
    }
    for (let j = 0; j < 80; j++)
      strip(
        sector,
        asphalt,
        0,
        2950,
        j * 400 - 15999,
        j * 400 - 15980,
        0.85,
        80,
      );
    for (let material of [asphalt, wall]) {
      let roads = sector.children.filter(
        (o): o is T.Mesh => o instanceof T.Mesh && o.material === material,
      );
      sector.remove(...roads);
      sector.add(
        new T.Mesh(mergeGeometries(roads.map((o) => o.geometry)), material),
      );
    }
    for (let i = 0; i < 16; i++) {
      let tile = {
        parent: group(sector),
        distant: group(sector),
        center: point(a, i * 2000 - 15000),
        i,
        k,
        id,
      };
      tiles.push(tile);
      populate(tile, false);
    }
    let track = group(transport);
    track.rotation.y = -a / R;
    valleys.push({ id, sector, proxy, track });
    strip(track, rail, -146, 17, -16000, 16000, 17.1, 2);
    for (let s of [-151, -141])
      strip(track, asphalt, s, 3, -16000, 16000, 17.3, 1);
    let b = new Batch();
    b.place(0, -11500, 0, 3970, 25, 28, steel);
    b.place(0, -11500, 3900, 100, 410, 125, metal);
    b.finish(track);
    for (let n = 0; n < 62; n++) {
      let person = n > 59,
        train = n < 8,
        lift = n === 8,
        node = group(track),
        v = (n % 2 ? 1 : -1) * (train ? 66 : 18);
      let cars = new Batch();
      for (let j = 0; j < (train ? 8 : 1); j++) {
        let len = train ? 29 : lift ? 18 : 5,
          w = train ? 5 : lift ? 14 : 2.4,
          h = train ? 4 : lift ? 20 : 2;
        cars.add(0, j * 31, 0, h, len, w, n % 3 ? metal : orange);
        cars.add(-h * 0.22, j * 31, 0, h * 0.35, len * 0.89, w + 0.1, navy);
        cars.add(
          0,
          j * 31 + (Math.sign(v) * len) / 2,
          0,
          h * 0.3,
          0.2,
          w,
          0xffffff,
          0,
          lit,
        );
      }
      if (person) {
        box(node, wall, 0, 0, 0, 1.2, 0.48, 0.48);
        box(node, rail, -0.76, 0, 0, 0.32, 0.36, 0.36);
      } else cars.finish(node);
      traffic.push({
        node,
        s: person
          ? n % 2
            ? 19
            : -19
          : train
            ? -146 + Math.sign(v) * 5
            : lift
              ? 25
              : Math.sign(v) * 6,
        v: person ? v / 13 : v,
        t: person ? 16180 : n * 4333,
        lift,
      });
    }
  }
  meshAxis(transport);
}
function meshAxis(g: T.Group) {
  let b = new Batch();
  b.add(0, 0, 0, 66, 32000, 66, metal, 0, undefined, tube);
  b.finish(g);
}
export function updateCity(
  id: number,
  p: T.Vector3,
  time: number,
  level: number,
  inside: boolean,
  cut: boolean,
) {
  for (let valley of valleys) {
    const active = valley.id === id && inside;
    valley.proxy.visible = !active;
    valley.sector.visible = active;
    valley.track.visible = active;
  }
  if (!inside) return;
  let built = false;
  for (let tile of tiles) {
    let dist = tile.id === id && inside ? p.distanceTo(tile.center) : Infinity;
    tile.parent.visible =
      (cut && id === tile.id) || dist < [6600, 10500, 18000, 34000][level];
    tile.distant.visible = dist < 34000 && !tile.parent.visible;
    if (!built && dist < 2600 && !tile.detail) {
      populate(tile, true);
      built = true;
    }
    if (tile.detail) tile.detail.visible = dist < 3300;
  }
  for (let { node, s, v, t, lift } of traffic) {
    let y = ((((t + time * v) % 31000) + 31000) % 31000) - 15500;
    node.position.copy(
      point(
        s,
        lift ? -11500 : y,
        lift
          ? 1950 + 1890 * Math.sin(time * 0.035 + t)
          : Math.abs(s) > 100
            ? 19.4
            : Math.abs(s) === 19
              ? 1.03
              : 1.9,
      ),
    );
    node.rotation.y = -s / R;
  }
}
