import { test } from "node:test";
import assert from "node:assert/strict";
import { Walker, intersects } from "../src/walk.ts";
import { stationFloor, config } from "../src/model.ts";
function simulate(fps: number, diagonal = false, sprint = false) {
  const walker = new Walker();
  let s = 0,
    y = 600,
    h = stationFloor(s, y) + config.eye;
  for (let i = 0; i < 3 * fps; i++) {
    const next = walker.move(
      1 / fps,
      s,
      y,
      h,
      0,
      +diagonal,
      1,
      sprint,
      () => false,
    );
    ({ s, y, h } = next);
  }
  return Math.hypot(s, y - 600);
}
test("walking and sprinting are normalized and stable across frame rates", () => {
  for (const sprint of [true, false]) {
    const a = simulate(30, false, sprint);
    assert.ok(Math.abs(a - (sprint ? 6.5 : 1.5) * 2.9) < 0.04);
    assert.ok(Math.abs(a - simulate(144, true, sprint)) < 0.02);
  }
});
test("sprint stops at wall and slides along it", () => {
  const walker = new Walker();
  const wall = { s: 5, y: 620, w: 2, l: 60 };
  const p = walker.move(1, 0, 620, 2.02, 0, 1, 1, true, (s, y) =>
    intersects(wall, s, y),
  );
  assert.ok(p.s > 3.4 && p.s <= 3.55 && p.y > 624);
});
test("one jump lands and deceleration is gradual", () => {
  const w = new Walker();
  w.jump = true;
  let p = w.move(0.3, 0, 620, 2.02, 0, 0, 1, true, () => false);
  assert.ok(p.h > 2.5);
  p = w.move(0.05, p.s, p.y, p.h, 0, 0, 0, false, () => false);
  assert.ok(p.speed > 1 && p.speed < 6);
  p = w.move(1, p.s, p.y, p.h, 0, 0, 0, false, () => false);
  assert.ok(Math.abs(p.h - 2.02) < 0.001 && p.speed < 0.001);
});
