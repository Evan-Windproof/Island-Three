import * as T from "three";
import { point, R, random } from "./model";
export const V = T.Vector3,
  G = T.Group,
  metal = 0xe2e1d9,
  steel = 0x656f7d,
  orange = 0xf18a37,
  navy = 0x243752;
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  let g = new G();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
export function texture(kind: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  let ctx = c.getContext("2d")!,
    rand = random();
  let palette: Record<string, string[]> = {
    hull: ["#e2e4e3", "#afb6bf", "#faf7ee"],
    foil: ["#829bb5", "#ecfaff", "#4b6588"],
    solar: ["#162542", "#345384", "#446492"],
    city: ["#e4dac6", "#798994", "#526574"],
    farm: ["#85944b", "#b6b46a", "#607741"],
    grass: ["#709559", "#61844a", "#87a257"],
  };
  const colors = palette[kind] ?? palette.city;
  ctx.fillStyle = kind === "city" ? "#354355" : "#303b48";
  ctx.fillRect(0, 0, 512, 512);
  const n =
    kind === "city" ? 8 : kind === "hull" ? 16 : kind === "farm" ? 4 : 12;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      let x = (i * 512) / n,
        y = (j * 512) / n,
        d = 512 / n;
      ctx.fillStyle = colors[Math.floor(rand() ** 3 * 3)];
      ctx.fillRect(x, y, d - (kind === "city" ? 0 : 1), d - 1);
      if (kind === "city") {
        ctx.fillStyle = rand() < 0.28 ? "#ffde96" : "#344e62";
        ctx.fillRect(x + 3, y + 5, 58, 44);
        ctx.fillStyle = "#192d39";
        ctx.fillRect(x + 3, y + 5, 58, 5);
        ctx.fillStyle = "#93a6ad";
        ctx.fillRect(x + 31, y + 9, 2, 40);
        ctx.fillStyle = "#ffffff1c";
        ctx.fillRect(x + 5, y + 10, 54, 15);
      }
      if (kind === "hull") {
        ctx.fillStyle = "#525962";
        if (rand() < 0.22) ctx.fillRect(x + 3, y + 3, 10, 6);
      }
      if (kind === "solar" || kind === "farm") {
        ctx.fillStyle = "#ffffff44";
        for (let l = 0; l < d; l += 6) ctx.fillRect(x + l, y, 1, d);
      }
    }
  if (kind === "grass") {
    ctx.fillStyle = "#769554";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 700; i++) {
      ctx.fillStyle = rand() < 0.5 ? "#42542123" : "#cbc67922";
      ctx.beginPath();
      ctx.arc(rand() * 512, rand() * 512, rand() * 44, 0, 7);
      ctx.fill();
    }
  }
  if (kind === "grass")
    for (let i = 0; i < 60000; i++) {
      ctx.fillStyle = rand() < 0.5 ? "#b3c27d50" : "#354a3060";
      ctx.fillRect(rand() * 512, rand() * 512, 5, 5);
    }
  if (kind === "foil") {
    let grad = ctx.createLinearGradient(0, 0, 512, 260);
    ["#122647cc", "#c0e4ffba", "#fffdfaee", "#4e7095aa", "#122747cc"].forEach(
      (v, i) => grad.addColorStop(i / 4, v),
    );
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  if (kind === "night") {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++)
        if (rand() < 0.46) {
          ctx.fillStyle = ["#ffddad", "#855c38", "#a78154", "#b0d3ff"][
            Math.floor(rand() * 4)
          ];
          ctx.fillRect(i * 64 + 6, j * 64 + 8, 52, 35);
        }
  }
  let t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
export const mat = (color: number, map?: T.Texture) =>
  new T.MeshStandardMaterial({ color, map: map ?? null, side: T.DoubleSide });
export const plain = mat(0xffffff),
  hull = mat(0xffffff, texture("hull")),
  solar = mat(0xffffff, texture("solar")),
  foil = mat(0xffffff, texture("foil")),
  grass = mat(0xffffff, texture("grass")),
  farm = mat(0xffffff, texture("farm")),
  city = mat(0xffffff, texture("city")),
  lit = new T.MeshBasicMaterial({ color: 0xffce82 });
foil.roughness = 0.24;
foil.metalness = 0.28;
hull.roughness = 0.44;
hull.metalness = 0.25;
solar.roughness = 0.32;
solar.metalness = 0.3;
city.roughness = 0.53;
city.metalness = 0.12;
city.emissiveMap = texture("night");
export const cube = new T.BoxGeometry(),
  tube = new T.CylinderGeometry(1, 1, 1, 24),
  pine = new T.IcosahedronGeometry(1, 0).scale(1, 0.56, 1);
export function mesh(
  parent: T.Object3D,
  geo: T.BufferGeometry,
  m: T.Material,
  x = 0,
  y = 0,
  z = 0,
) {
  let a = new T.Mesh(geo, m);
  a.position.set(x, y, z);
  parent.add(a);
  return a;
}
export function box(
  parent: T.Object3D,
  m: T.Material,
  x: number,
  y: number,
  z: number,
  a: number,
  b: number,
  c: number,
) {
  let o = mesh(parent, cube, m, x, y, z);
  o.scale.set(a, b, c);
  return o;
}
export class Batch {
  data = new Map<T.Material, Map<T.BufferGeometry, [T.Matrix4, number][]>>();
  add(
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    color = metal,
    angle = 0,
    m: T.Material = plain,
    geo: T.BufferGeometry = cube,
    tilt = 0,
  ) {
    if (!this.data.has(m)) this.data.set(m, new Map());
    let d = this.data.get(m)!;
    if (!d.has(geo)) d.set(geo, []);
    let matrix = new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(0, -angle, tilt, "YXZ"))
      .scale(new V(a, b, c))
      .setPosition(x, y, z);
    d.get(geo)!.push([matrix, color]);
  }
  place(
    s: number,
    y: number,
    h: number,
    height: number,
    length: number,
    width: number,
    color = metal,
    m: T.Material = plain,
    geo: T.BufferGeometry = cube,
  ) {
    let p = point(s, y, h + height / 2);
    if (geo === cube)
      this.add(p.x, y, p.z, height, length, width, color, s / R, m);
    else
      this.add(
        p.x,
        y,
        p.z,
        length / 2,
        height,
        width / 2,
        color,
        s / R,
        m,
        geo,
        Math.PI / 2,
      );
  }
  finish(parent: T.Object3D) {
    this.data.forEach((shapes, m) =>
      shapes.forEach((list, geo) => {
        const inst = new T.InstancedMesh(geo, m, list.length);
        list.forEach(([matrix, color], i) => {
          inst.setMatrixAt(i, matrix);
          inst.setColorAt(i, new T.Color(color));
        });
        inst.castShadow = m !== lit && !m.transparent;
        inst.receiveShadow = true;
        parent.add(inst);
      }),
    );
  }
}
// Grid evaluated in surface coordinates, also supports meandering banks
export function strip(
  parent: T.Object3D,
  m: T.Material,
  s: number | ((y: number) => number),
  w: number | ((y: number) => number),
  start: number,
  end: number,
  h: number | ((s: number, y: number) => number),
  nx = 24,
  ny = 1,
  repeat = 1,
) {
  let pos = [],
    uv = [],
    idx = [];
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      let y = start + ((end - start) * j) / ny,
        u = i / nx,
        v = j / ny,
        t =
          (typeof s === "number" ? s : s(y)) +
          (u - 0.5) * (typeof w === "number" ? w : w(y));
      pos.push(...point(t, y, typeof h === "number" ? h : h(t, y)).toArray());
      uv.push(u * repeat, (v * repeat * (end - start)) / 4000);
      let a = j * (nx + 1) + i;
      if (i * j) idx.push(a - nx - 2, a - 1, a, a - nx - 2, a, a - nx - 1);
    }
  let geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return mesh(parent, geo, m);
}
