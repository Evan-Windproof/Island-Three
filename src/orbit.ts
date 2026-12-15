import * as T from "three";
import { R, L, W, random, config } from "./model";
import {
  V,
  group,
  metal,
  steel,
  orange,
  navy,
  mat,
  mesh,
  strip,
  box,
  Batch,
  hull,
  solar,
  foil,
  tube,
  lit,
} from "./mesh";
export const mirrors: T.Group[] = [],
  ships: T.Group[] = [],
  layers: Record<string, T.Group[]> = {};
export function layer(parent: T.Object3D, name: string) {
  let g = group(parent);
  (layers[name] ??= []).push(g);
  return g;
}
const glass = mat(0x3875aa),
  dark = mat(navy),
  rim = mat(steel),
  white = mat(metal),
  gold = mat(orange);
glass.transparent = true;
glass.opacity = 0.42;
glass.roughness = 0.18;
glass.metalness = 0.16;
glass.depthWrite = false;
function ring(g: T.Object3D, y: number, r: number, d: number, m: T.Material) {
  mesh(g, new T.TorusGeometry(r, d, 6, 96), m, 0, y).rotation.x = Math.PI / 2;
}
export function station(world: T.Scene, id: number) {
  const base = group(world, 0, 0, (id - 0.5) * config.spacing),
    spin = group(base),
    skin = layer(spin, "skin"),
    frame = layer(spin, "frame"),
    dock = layer(base, "dock"),
    ag = layer(spin, "ag"),
    wings = layer(spin, "wings");
  const beams = new Batch(),
    rand = random(config.seed + id);
  for (let k = 0; k < 3; k++) {
    let s = k * 2 * W;
    strip(skin, hull, s, W, -L / 2, L / 2, -95, 36, 1, 2);
    strip(skin, glass, s + W, W, -L / 2, L / 2, -80, 32);
    for (let n = -2; n <= 5; n++) {
      let edge = n === -2 || n === 2;
      beams.place(
        s + (n * W) / 4,
        0,
        -190,
        118,
        L,
        edge ? 148 : 36,
        edge ? metal : steel,
      );
      if (edge) beams.place(s + (n * W) / 4, 0, -205, 20, L, 48, orange);
    }
    let root = group(wings);
    root.rotation.y = -(s + W) / R;
    let hinge = group(root, 4350, -14400);
    mirrors.push(hinge);
    let panel = new Batch();
    for (let i = 0; i < 10; i++) {
      panel.add(0, 1410 + i * 2820, 0, 72, 2790, 3430, 0xffffff, 0, foil);
      panel.add(-60, 2820 * i, 0, 165, 60, 3560);
      for (let side of [-1, 1])
        panel.add(0, i * 2820 + 1410, side * 1730, 136, 2820, 54);
    }
    panel.add(-130, 14100, 0, 190, 28200, 95, steel);
    panel.add(0, 28200, 0, 140, 105, 3550, orange);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 10; j++) {
        panel.add(
          -104,
          j * 2820 + 1410,
          side * 845,
          72,
          3290,
          65,
          steel,
          0,
          undefined,
          undefined,
          0,
        );
        panel.add(62, j * 2820 + 1410, side * 865, 24, 2800, 29, steel);
      }
      panel.add(
        0,
        28274,
        side * 1720,
        95,
        85,
        85,
        side === 1 ? 0x84ffcf : 0xff6730,
        0,
        lit,
      );
    }
    panel.finish(hinge);
    for (let j = -3; j <= 3; j++) {
      const joint = mesh(root, tube, j % 2 ? gold : rim, 4480, -14400, j * 500);
      joint.rotation.x = Math.PI / 2;
      joint.scale.set(210, 444, 210);
    }
    for (let j = -7; j <= 7; j++) {
      const t = j * 2000 + 500;
      beams.place(s, t, -262, 168, 620, 315, steel);
      beams.place(s, t, -283, 27, 421, 204, metal);
      beams.place(s, t, -300, 18, 366, 108, navy);
      for (let side of [-1, 1]) {
        beams.place(s + side * 540, t, -140, 52, 1190, 42, steel);
        beams.place(
          s + side * 884,
          t,
          -134,
          41,
          1150,
          430,
          j % 3 ? metal : 0xb5bec2,
          solar,
        );
      }
      if (j % 4 === 0) beams.place(s, t, -337, 44, 80, 107, 0xffce93, lit);
    }
    box(root, rim, 4240, -14400, 0, 530, 440, 3600);
  }
  for (let i = -16; i <= 16; i++) {
    ring(frame, i * 1000, 4120, i % 4 ? 32 : 94, i % 4 ? rim : white);
    if (i % 8 === 0) ring(frame, i * 1000 + 148, 4110, 54, gold);
  }
  beams.finish(frame);
  for (let sign of [-1, 1]) {
    let end = group(frame, 0, sign * 16000);
    end.rotation.x = sign < 0 ? Math.PI : 0;
    mesh(
      end,
      new T.SphereGeometry(R + 80, 80, 18, 0, Math.PI * 2, 0, Math.PI / 2),
      hull,
    ).scale.y = 0.56;
    for (let j = 1; j <= 5; j++)
      ring(
        end,
        j * 390,
        4080 * Math.sqrt(1 - ((390 * j) / 2285) ** 2),
        j === 4 ? 98 : 44,
        j === 4 ? gold : rim,
      );
    for (let [y, r, d, m] of [
      [18150, 1730, 440, rim],
      [18500, 1370, 420, hull],
      [18800, 1200, 200, gold],
      [19100, 990, 520, rim],
      [19500, 710, 380, hull],
      [19700, 455, 60, dark],
    ] as const)
      mesh(dock, tube, m, 0, sign * y).scale.set(r, d, r);
    let b = new Batch();
    for (let j = 0; j < 24; j++) {
      let t = (j * Math.PI) / 12;
      b.add(
        1240 * Math.cos(t),
        sign * 18650,
        1240 * Math.sin(t),
        540,
        540,
        200,
        j % 3 ? metal : orange,
        t,
      );
      b.add(
        2060 * Math.cos(t),
        sign * 18150,
        2060 * Math.sin(t),
        850,
        320,
        440,
        steel,
        t,
        hull,
      );
    }
    for (let side of [-1, 1]) {
      b.add(side * 2600, sign * 19150, 0, 3900, 160, 160);
      for (let j = 0; j < 5; j++)
        b.add(
          side * (2040 + j * 610),
          sign * 19150,
          0,
          570,
          85,
          3600,
          0xffffff,
          0,
          solar,
        );
      b.add(side * 1160, sign * 19500, 0, 830, 670, 1140, metal, 0, hull);
      b.add(side * 1160, sign * 19840, 0, 600, 30, 850, navy);
      for (let j = 0; j < 10; j++)
        b.add(
          side * 730,
          sign * 18950,
          (j - 5) * 210,
          330,
          430,
          185,
          j % 2 ? orange : metal,
        );
    }
    if (!id) {
      for (let z = 0; z < 22400; z += 800) {
        for (let x of [-340, 340]) b.add(x, sign * 19000, z, 160, 240, 820);
        b.add(
          0,
          sign * 19000,
          z,
          1100,
          120,
          104,
          metal,
          (Math.PI / 4) * (z % 1600 ? 1 : -1),
        );
        if (z > 5600 && z < 16800)
          b.add(0, sign * 19000, z, 4400, 70, 740, steel, 0, hull);
      }
    }
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6;
      b.add(
        590 * Math.cos(a),
        sign * 19710,
        590 * Math.sin(a),
        90,
        80,
        143,
        j % 2 ? orange : metal,
        a,
      );
      b.add(
        893 * Math.cos(a),
        sign * 19402,
        893 * Math.sin(a),
        48,
        60,
        80,
        j % 2 ? 0x54ffdf : 0xff5843,
        a,
        lit,
      );
    }
    if (!id)
      for (let j = 0; j < 62; j++)
        b.add(0, sign * 19047, 5850 + j * 174, 4270, 29, 38, navy);
    b.finish(dock);
  }
  ring(ag, -15400, 6800, 124, rim);
  ring(ag, -14900, 6800, 70, white);
  let pods = new Batch();
  for (let j = 0; j < 48; j++) {
    let a = (j * Math.PI) / 24;
    if (j % 4 === 0) pods.place(a * R, -15400, -2800, 2700, 150, 140, metal);
    pods.place(a * R, -15100, -3210, 730, 1420, 710, 0xffffff, hull);
    pods.place(a * R, -15100, -3230, 45, 1180, 570, 0x94bc80);
    pods.place(
      a * R,
      -15860,
      -3060,
      470,
      130,
      430,
      rand() < 0.25 ? orange : navy,
    );
  }
  pods.finish(ag);
  for (let i = 0; i < 8; i++) {
    let ship = group(dock);
    ships.push(ship);
    box(ship, hull, 0, 0, 0, 180, 650, 190);
    box(ship, gold, 0, 140, 0, 230, 210, 210);
    box(ship, lit, 0, -337, 0, 105, 35, 105);
    box(ship, solar, 0, -115, 0, 860, 155, 39);
  }
  return { base, spin };
}
export function sky(scene: T.Scene) {
  const rand = random(),
    pos = [],
    colors = [];
  for (let i = 0; i < 18000; i++) {
    let a = rand() * Math.PI * 2,
      z = rand() * 2 - 1,
      d = Math.sqrt(1 - z * z),
      v = 0.08 + rand() ** 9;
    pos.push(420000 * d * Math.cos(a), 420000 * z, 420000 * d * Math.sin(a));
    colors.push(v * 0.8, v * 0.86, v);
  }
  let geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  scene.add(
    new T.Points(
      geo,
      new T.PointsMaterial({
        size: 1.35,
        sizeAttenuation: false,
        vertexColors: true,
      }),
    ),
  );
  let sun = new V(120000, -180000, 245000);
  mesh(
    scene,
    new T.SphereGeometry(4200, 40, 20),
    new T.MeshBasicMaterial({ color: 0xfff6ce }),
  ).position.copy(sun);
  let lamp = new T.DirectionalLight(0xffedd4, 3.1);
  lamp.position.copy(sun);
  scene.add(lamp, new T.HemisphereLight(0xd5e8ff, 0x8491ac, 1.24));
  for (let moon of [false, true]) {
    let c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    let ctx = c.getContext("2d")!;
    ctx.fillStyle = moon ? "#9b948b" : "#185391";
    ctx.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 110; i++) {
      let x = rand() * 1024,
        y = rand() * 512;
      ctx.fillStyle = moon ? "#403f4020" : i < 26 ? "#8c9568aa" : "#effaff6a";
      for (let j = 0; j < 100; j++) {
        x += rand() * 13 - 4;
        y += rand() * 12 - 6;
        ctx.beginPath();
        ctx.ellipse(x, y, rand() * 20, rand() * 8, 0, 0, 7);
        ctx.fill();
      }
    }
    let tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    let planet = mesh(
      scene,
      new T.SphereGeometry(moon ? 3700 : 18600, 96, 48),
      mat(0xffffff, tex),
    );
    planet.position.copy(
      moon ? new V(-190000, 57000, -119000) : new V(-82000, -231000, -75000),
    );
    if (!moon) {
      let glow = mesh(
        planet,
        new T.SphereGeometry(18700, 96, 48),
        new T.ShaderMaterial({
          transparent: true,
          blending: T.AdditiveBlending,
          vertexShader:
            "varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);f=pow(1.-max(0.,dot(normalMatrix*normal,normalize(-p.xyz))),3.);gl_Position=projectionMatrix*p;}",
          fragmentShader:
            "varying float f;void main(){gl_FragColor=vec4(.34,.68,1.,f);}",
        }),
      );
      glow.renderOrder = 3;
    }
  }
}
