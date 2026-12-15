import * as T from "three";
import { Batch, metal, navy, steel, lit, orange } from "./mesh";
import { disc, pool } from "./materials";
const wheel = new T.CylinderGeometry(1, 1, 1, 10).rotateX(Math.PI / 2);
const beam = disc.clone().rotateZ(Math.PI / 2);
// Model coordinates are radial, longitudinal and transverse, in meters.
export function vehicle(root: T.Group, kind: number, sign: number) {
  const b = new Batch(),
    train = kind === 5,
    bus = kind === 1;
  const length = [4.6, 11, 6, 5.6, 5.4, 29][kind],
    width = train ? 4.6 : bus ? 2.48 : kind ? 2.1 : 1.85;
  const color = [0x447396, 0xe4aa47, metal, orange, 0xb33b33, 0xdbe2ea][kind];
  const top = [1.48, 3.15, 2.75, 2.35, 2.5, 4][kind];
  const tire = bus || train ? 0.46 : 0.34;
  for (let i = 0; i < (train ? 8 : 1); i++) {
    const y = i * 31;
    const panel = (
      height: number,
      offset: number,
      z: number,
      h: number,
      l: number,
      w: number,
      c: number,
      bright = false,
    ) =>
      b.add(
        (train ? 2 : 0) - height,
        y + offset * sign,
        z,
        h,
        l,
        w,
        c,
        0,
        bright ? lit : undefined,
      );
    panel(0.72, 0, 0, 0.83, length, width, color);
    const cabin = kind === 0 ? length * 0.62 : length * 0.97;
    panel((top + 1) / 2, 0, 0, top - 1, cabin, width * 0.94, 0x253c4c);
    panel(top, 0, 0, 0.15, cabin, width * 0.97, color);
    if (kind === 2 || kind === 3 || kind === 4)
      panel(top / 2 + 0.28, -0.95, 0, top - 0.46, length - 2, width, metal);
    for (let j = -cabin / 2 + 0.34; j < cabin / 2; j += 1.55)
      panel((top + 1) / 2, j, 0, top - 1, 0.09, width * 0.96, color);
    for (let end of [-1, 1]) {
      panel(0.45, (end * length) / 2, 0, 0.2, 0.15, width * 0.95, steel);
      for (let side of [-1, 1]) {
        panel(
          0.81,
          (end * length) / 2,
          side * width * 0.34,
          0.17,
          0.1,
          0.35,
          end > 0 ? 0xfff3cf : 0xff3025,
          true,
        );
        b.add(
          (train ? 2 : 0) - tire,
          y + end * length * 0.31,
          side * width * 0.46,
          tire,
          tire,
          0.23,
          0x202329,
          0,
          undefined,
          wheel,
        );
        b.add(
          (train ? 2 : 0) - tire,
          y + end * length * 0.31,
          side * (width * 0.46 + 0.12),
          tire * 0.55,
          tire * 0.55,
          0.03,
          steel,
          0,
          undefined,
          wheel,
        );
      }
    }
    if (kind === 3 || kind === 4)
      panel(
        top + 0.14,
        1.5,
        0,
        0.18,
        0.39,
        1.32,
        kind === 3 ? orange : 0x69acff,
        true,
      );
    if (!train)
      b.add(
        -0.105,
        y + sign * (length / 2 + 4),
        0,
        1,
        6,
        2.3,
        0xffefca,
        0,
        pool,
        beam,
      );
  }
  b.finish(root);
}
