import * as T from "three";
import { point, W, river, district, R } from "./model";
import { strip } from "./mesh";

// These annotations deliberately remain visible through the pressure hull.
export class Overlay {
  root = new T.Group();
  pulses: T.Mesh[] = [];
  draw(parent: T.Object3D, mode: number) {
    this.root.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.material.dispose();
        o.geometry.dispose();
      }
      if (o instanceof T.Line) o.material.dispose();
    });
    this.root.clear();
    parent.add(this.root);
    this.pulses = [];
    if (mode < 0) return;
    const color = [
      0xff9150, 0xffcc63, 0x7beaff, 0xffae37, 0x48bbff, 0x83ffcc, 0x8fed79,
      0xef9374, 0xffaf5e, 0xff7979, 0xcbacff,
    ][mode];
    const material = (opacity = 0.55) =>
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        depthTest: false,
        depthWrite: false,
        side: T.DoubleSide,
      });
    for (let k = 0; k < 3; k++) {
      let a = k * 2 * W;
      if (mode === 8) {
        for (let j = 1; j <= 4; j++) {
          const dir = point(a, 0).normalize();
          const arrow = new T.ArrowHelper(
            dir,
            point(a, 0, R - j * 750),
            j * 180,
            color,
            130,
            110,
          );
          for (let object of [arrow.line, arrow.cone]) {
            const m = object.material as T.Material;
            m.transparent = true;
            m.depthTest = false;
            m.depthWrite = false;
          }
          this.root.add(arrow);
        }
      } else if ([2, 3, 4, 5].includes(mode)) {
        const path = (y: number) =>
          point(
            a + (mode === 2 ? -146 : mode === 4 ? river(y) : 0),
            y,
            mode === 3 ? -500 : mode === 5 ? 1300 : 50,
          );
        const curve = new T.CatmullRomCurve3(
          Array.from({ length: 161 }, (_, i) => path(i * 200 - 16000)),
        );
        this.root.add(
          new T.Mesh(new T.TubeGeometry(curve, 160, 44, 6), material()),
        );
        for (let j = 0; j < 7; j++) {
          let pulse = new T.Mesh(
            new T.SphereGeometry(105, 8, 6),
            material(0.95),
          );
          pulse.userData.path = path;
          this.root.add(pulse);
          this.pulses.push(pulse);
        }
      } else
        for (let i = 0; i < 16; i++) {
          const d = district(i, k);
          if (
            mode === 10 ||
            (mode === 0 && [0, 1, 5].includes(d)) ||
            d === [-1, 1, -1, -1, -1, -1, 2, 4, -1, 5][mode]
          ) {
            let y = i * 2000 - 16000;
            strip(
              this.root,
              material(mode === 0 ? [0.66, 0.35, 0, 0, 0, 0.15][d] : 0.34),
              a,
              W * 0.9,
              y + 50,
              y + 1950,
              mode === 10 ? -130 : 110,
            );
          }
        }
    }
    this.root.traverse((o) => (o.renderOrder = 20));
  }
  update(seconds: number) {
    this.pulses.forEach((p, i) =>
      p.position.copy(
        p.userData.path(((seconds * 180 + (i * 32000) / 7) % 32000) - 16000),
      ),
    );
  }
}
