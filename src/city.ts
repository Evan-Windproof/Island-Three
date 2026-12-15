import { avenue, frontage, bank, Parcel } from "./street";
import { intersects } from "./walk";
import { water, asphalt, concrete as wall, soil } from "./materials";
export { environment } from "./materials";
import { vehicle } from "./vehicle";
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
const rail = mat(0xd6d6d1);
const parcels = new Map<number, Parcel[]>();
function key(id: number, k: number, i: number) {
  return id * 48 + k * 16 + i;
}
export function blocked(id: number, k: number, s: number, y: number) {
  if (Math.abs(s) <= 26) {
    const offset = (y + 16000) % 200;
    if (Math.abs(Math.abs(s) - 17.5) < 0.5 && Math.abs(offset - 110) < 3.8)
      return true;
    if (
      Math.abs(Math.abs(s) - 20) < 1.7 &&
      Math.abs(offset - 34 - 37 * Math.round((offset - 34) / 37)) < 3.15
    )
      return true;
  }
  const blocks = parcels.get(key(id, k, Math.floor((y + 16000) / 2000)));
  return blocks?.some((block) => intersects(block, s, y)) ?? false;
}
type Tile = {
  parent: T.Group;
  center: T.Vector3;
  i: number;
  k: number;
  id: number;
  distant: T.Group;
};
const valleys: {
  id: number;
  sector: T.Group;
  proxy: T.Mesh;
  track: T.Group;
  terrainMesh: T.Mesh;
  coarseTerrain: T.Mesh;
}[] = [];
const tiles: Tile[] = [],
  traffic: {
    node: T.Group;
    s: number;
    v: number;
    t: number;
    lift: boolean;
    k: number;
    id: number;
    kind: number;
  }[] = [];
function populate(tile: Tile) {
  let { parent, i, k, id } = tile,
    y0 = i * 2000 - 16000,
    d = district(i, k),
    rand = random(config.seed + id * 500 + i + 32 * k),
    b = new Batch(),
    low = new Batch();
  let g = parent;
  const blocks: Parcel[] = [];
  parcels.set(key(id, k, i), blocks);
  function register(
    s: number,
    y: number,
    w: number,
    l: number,
    height: number,
    kind = d,
    round = false,
  ) {
    blocks.push({ s, y, w, l, height, kind, round });
  }
  // Reuse these exact building footprints for collision and close-up detailing.
  for (let row = 0; row < 10; row++) {
    let y = y0 + row * 200 + 100;
    for (let col = -7; col <= 6; col++) {
      let s = col * 200 + 100;
      if (Math.abs(s - river(y)) < width(y) + 125 || s === -100) continue;
      const park = d === 3 || (rand() < 0.12 && !(d === 0 && col === 0));
      if (park) {
        for (let n = 0; n < 6; n++) {
          let a = s + rand() * 154 - 77,
            j = y + rand() * 150 - 75,
            h = 12 + rand() * 32;
          let green = rand() < 0.5 ? 0x275b3a : 0x42713b;
          b.place(a, j, 0, h * 0.5, 0.9, 0.9, 0x644731);
          b.place(
            a,
            j,
            h * 0.27,
            h * 0.73,
            h * 0.56,
            h * 0.51,
            green,
            undefined,
            pine,
          );
        }
        continue;
      }
      if (d === 2) {
        low.place(s, y, 1, 1, 183, 175, 0x98a857);
        if (row % 4 === 3) {
          for (let r = -2; r <= 2; r++)
            for (let q = -2; q <= 2; q++) {
              b.place(s + r * 32, y + q * 32, 0, 5, 0.45, 0.45, 0x755641);
              b.place(
                s + r * 32,
                y + q * 32,
                3,
                9,
                16,
                16,
                0x486e35,
                undefined,
                pine,
              );
            }
        } else if (row % 4 !== 1) {
          b.place(
            s,
            y,
            0.15,
            0.2,
            176,
            172,
            row % 3 ? 0xffe785 : 0xbce781,
            farm,
          );
          b.place(s + 87, y, 0, 0.6, 176, 1.5, 0x487983);
        } else
          for (let j = -1; j <= 1; j++) {
            register(s + j * 54, y, 45, 149, 12, 8);
            b.place(s + j * 54, y, 0, 9, 149, 45, 0xaad8d7);
            for (let q = -3; q <= 3; q++)
              b.place(s + j * 54, y + q * 22, 0, 10, 1, 46, metal);
            b.place(s + j * 54, y, 9, 2, 149, 44, 0x719c99);
          }
        continue;
      }
      let tall = (d === 0 && rand() > 0.22) || (d === 1 && rand() < 0.25),
        h = tall
          ? 60 + rand() ** 2 * (d ? 94 : 330)
          : d === 1
            ? 11 + rand() * 15
            : 28 + rand() * 40;
      let w = tall ? 42 + rand() * 48 : 82 + rand() * 38,
        l = tall ? 45 + rand() * 46 : 100,
        round = rand() < 0.15,
        shade = [0xe9eef0, 0xeecfad, 0xb2cad1, 0xfff9e9][
          Math.floor(rand() * 4)
        ];

      if (d === 0 && col === 0) {
        w = 112;
        l = 126;
        round = false;
        h = row % 3 === 0 ? 25 : 65 + rand() * 100;
      }
      const shape = round ? tube : undefined;
      if (d === 4) h = 18 + rand() * 14;
      if (d === 0 && !tall) h = 14 + rand() * 10;
      if (d === 1 && !tall && col % 2 === 0) {
        {
          low.place(s, y, 0, 9, 98, 110, 0xc17555);
          for (let a of [-1, 1])
            for (let j of [-1, 0, 1]) {
              register(s + j * 48, y + a * 46, 28, 30, 8);
              b.place(s + j * 48, y + a * 46, 0, 8, 30, 28, shade, city);
              b.place(s + j * 48, y + a * 46, 8, 0.6, 32, 31, steel);
              b.place(s + j * 48 + 4, y + a * 46, 8.6, 1, 12, 9, navy);
            }
        }
        continue;
      }
      {
        register(s, y, w, l, h, d, round);
        if (tall && d === 0) shade = col % 2 ? 0x9ad5e8 : 0xb5d5db;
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
        if (tall) {
          b.place(s, y, h + 3, h * 0.08, l * 0.62, w * 0.67, steel);
          if (h > 260) {
            b.place(s, y, h * 1.08 + 3, 36, 2, 2, metal);
            b.place(s, y, h * 1.08 + 39, 2, 2, 2, 0xff3829, lit);
          }
        } else if (d === 5) {
          for (let j = -3; j <= 3; j++)
            b.place(
              s + j * 10,
              y - l / 2 - 3,
              0,
              h,
              2.5,
              2.5,
              metal,
              undefined,
              tube,
            );
        }
        if (d === 4)
          for (let a of [-1, 1]) register(s + a * 26, y + 73, 32, 32, 58, 8);

        if (d === 4)
          for (let a of [-1, 1])
            b.place(s + a * 26, y + 73, 0, 58, 32, 32, metal, undefined, tube);
        if (d === 5 && row % 3 === 0) {
          b.place(s, y, h + 4, 2, 50, 12, 0xef482e);
          b.place(s, y, h + 4, 2, 12, 50, 0xef482e);
        }
      }
    }
  }
  {
    for (let n = 0; n < config.trees; n++) {
      let s = (rand() < 0.5 ? -1 : 1) * (1510 + rand() * 548),
        y = y0 + rand() * 2000;
      b.place(s, y, terrain(s, y) - 3, 14, 1, 1, 0x584630);
      b.place(
        s,
        y,
        terrain(s, y) + 6,
        22 + rand() * 26,
        21,
        21,
        0x325f34,
        undefined,
        pine,
      );
    }
    for (let n = 0; n < 20; n++) {
      b.place(-146, y0 + n * 100 + 10, 0, 17, 6, 9, steel);
      register(-146, y0 + n * 100 + 10, 9, 6, 17, 8);
    }
    if (i % 3 === 0) {
      b.place(-146, y0 + 500, 14, 3, 350, 82, metal);
      for (let a of [-1, 1]) {
        b.place(-146 + a * 28, y0 + 500, 27, 3, 325, 33, 0x65adbc);
        for (let j = -3; j <= 3; j++)
          b.place(-146 + a * 35, y0 + 500 + j * 45, 16, 12, 2, 2, orange);
      }
      b.place(-79, y0 + 500, 0, 16, 35, 55, steel);
      register(-79, y0 + 500, 55, 35, 16, 8);
    }
  }
  low.finish(tile.distant);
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
    const terrainMesh = strip(
      sector,
      grass,
      0,
      W,
      -16000,
      16000,
      terrain,
      112,
      256,
      10,
    );
    terrainMesh.receiveShadow = true;
    const coarseTerrain = strip(
      sector,
      grass,
      0,
      W,
      -16000,
      16000,
      (s, y) => terrain(s, y) - 1.2,
      32,
      96,
      10,
    );
    for (const a of [-1, 1])
      strip(
        sector,
        soil,
        (y) => river(y) + a * width(y),
        16,
        -16000,
        16000,
        0.49,
        1,
        256,
      );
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
        (x, y) => Math.min(0.85, 0.18 + Math.max(0, Math.abs(x) - 320) * 0.003),
        96,
      );
    for (let material of [asphalt, wall]) {
      let roads = sector.children.filter(
        (o): o is T.Mesh => o instanceof T.Mesh && o.material === material,
      );
      sector.remove(...roads);
      sector.add(
        Object.assign(
          new T.Mesh(mergeGeometries(roads.map((o) => o.geometry)), material),
          { receiveShadow: true },
        ),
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
      populate(tile);
    }
    let track = group(transport);
    track.rotation.y = -a / R;
    valleys.push({ id, sector, proxy, track, terrainMesh, coarseTerrain });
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
      const kind = n === 9 ? 0 : n === 10 ? 1 : n % 5;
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
      } else {
        const coarse = group(node);
        cars.finish(coarse);
        if (!lift) {
          const detail = group(node);
          detail.visible = false;
        }
      }
      traffic.push({
        id,
        k,
        kind,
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
        t: person ? 16180 : n === 9 ? 16164 : n === 10 ? 16228 : n * 4333,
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
  const angle = Math.atan2(p.z, p.x);
  const activeValley = ((Math.round((angle * 3) / (2 * Math.PI)) % 3) + 3) % 3;
  for (let valley of valleys) {
    const active = valley.id === id && inside;
    const full = level >= 2 || valley === valleys[id * 3 + activeValley];
    valley.terrainMesh.visible = full;
    valley.coarseTerrain.visible = !full;
    valley.proxy.visible = !active;
    valley.sector.visible = active;
    valley.track.visible = active;
  }
  if (!inside) return;

  for (let tile of tiles) {
    let dist = tile.id === id && inside ? p.distanceTo(tile.center) : Infinity;
    tile.parent.visible =
      (cut && id === tile.id) || dist < [6600, 10500, 18000, 34000][level];
    tile.distant.visible = dist < 34000 && !tile.parent.visible;
  }
  const valley = activeValley;
  const arc =
    Math.atan2(
      Math.sin(angle - (valley * 2 * Math.PI) / 3),
      Math.cos(angle - (valley * 2 * Math.PI) / 3),
    ) * R;
  updateNearby(
    id,
    valley,
    arc,
    p.y,
    level,
    Math.abs(R - Math.hypot(p.x, p.z)) < 800,
  );
  for (let { node, s, v, t, lift, k, id: vehicleId, kind } of traffic) {
    if (id !== vehicleId) continue;
    let y = ((((t + time * v) % 31000) + 31000) % 31000) - 15500;
    const near =
      valley === k &&
      Math.abs(p.y - y) < [230, 400, 650, 900][level] &&
      Math.abs(arc - s) < 900;
    if (!lift && Math.abs(s) !== 19) {
      if (near && !node.children[1].children.length)
        vehicle(
          node.children[1] as T.Group,
          Math.abs(s) > 100 ? 5 : kind,
          Math.sign(v),
        );
      node.children[0].visible = !near;
      node.children[1].visible = near;
    }
    const road = near ? 0.18 : 1.17;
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
              : road,
      ),
    );
    node.rotation.y = -s / R;
  }
}

// Cache only the occupied neighborhood. The base tiles stay instanced at distance.
const nearCells = new Map<string, T.Group>();
function updateNearby(
  id: number,
  k: number,
  s: number,
  y: number,
  level: number,
  active: boolean,
) {
  const live = new Set<string>();
  if (active) {
    const parent = valleys[id * 3 + k].sector;
    const n = Math.floor((y + 16000) / 200),
      column = Math.floor(s / 200);
    const radius = [1, 2, 3, 4][level];
    for (let i = Math.max(0, n - radius); i <= Math.min(159, n + radius); i++) {
      const name = [id, k, i, column, level].join("/");
      live.add(name);
      if (nearCells.has(name)) continue;
      const g = group(parent),
        b = new Batch(),
        t = i * 200 - 15900;
      nearCells.set(name, g);
      if (Math.abs(s) < 550) avenue(b, t, level);
      if (Math.abs(s - river(t)) < 650) {
        bank(b, t, level);
        if (i % 2 === 0) {
          const center = t - 89;
          for (const a of [-1, 1])
            for (
              let x = river(center) - width(center) - 28;
              x < river(center) + width(center) + 28;
              x += 8
            ) {
              b.place(x, center + a * 9, 0.86, 1.3, 0.22, 0.25, steel);
              b.place(x + 4, center + a * 9, 2, 0.17, 0.24, 8.1, metal);
            }
        }
      }
      for (const block of parcels.get(key(id, k, Math.floor(i / 10))) ?? []) {
        if (
          block.kind !== 8 &&
          Math.abs(block.s - (column + 0.5) * 200) < 350 &&
          Math.floor((block.y + 16000) / 200) === i
        )
          frontage(b, block, level);
      }
      b.finish(g);
    }
  }
  for (const [name, g] of nearCells)
    if (!live.has(name)) {
      g.removeFromParent();
      g.children.forEach((child) => (child as T.InstancedMesh).dispose());
      nearCells.delete(name);
    }
}
