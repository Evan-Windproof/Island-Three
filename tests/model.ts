import test from "node:test";
import assert from "node:assert/strict";
import {
  R,
  gravity,
  period,
  point,
  surface,
  random,
  spin,
  terrain,
  light,
} from "../src/model.ts";
test("surface round trip and inward vertical", () => {
  for (let s = -12000; s < 12000; s += 123) {
    let p = point(s, 12, 23),
      a = surface(p);
    assert.ok(
      Math.abs(a.s - s) < 1e-8 && Math.abs(a.h - 23) < 1e-8 && a.y === 12,
    );
    assert.ok(point(s, 12, 24).length() < p.length());
  }
});
test("counterrotation and acceleration", () => {
  assert.ok(Math.abs(60 / period - 0.473) < 0.001);
  assert.equal(spin(20, 0), -spin(20, 1));
  assert.equal(gravity(0), 0);
  assert.ok(Math.abs(gravity(R) - 9.80665) < 1e-10);
});
test("repeatable layout stream", () => {
  const a = random(),
    b = random();
  for (let i = 0; i < 500; i++) assert.equal(a(), b());
});
test("flat transport corridor, daylight and dusk", () => {
  assert.equal(terrain(100, 40), 0);
  assert.deepEqual([0, 6, 12].map(light), [0, 0.5, 1]);
  assert.ok(Math.abs(light(18) - 0.5) < 1e-6);
});
import { floorAt, W, district } from "../src/model.ts";
test("terrain collision matches sampled mesh and crossing", () => {
  assert.ok(Math.abs(floorAt(W / 2, 250) - terrain(W / 2, 250)) < 1e-6);
  assert.ok(floorAt(580, 8) > 0.85);
  assert.ok(floorAt(0, 250) < 0.5);
});
test("every valley has six district types", () => {
  for (let k = 0; k < 3; k++)
    assert.equal(
      new Set(Array.from({ length: 16 }, (_, i) => district(i, k))).size,
      6,
    );
});
import { stationFloor, valleyY } from "../src/model.ts";
test("platform entry from either direction", () => {
  assert.equal(stationFloor(-123, 2380), 17.2);
  assert.equal(stationFloor(-123, 2620), 17.2);
  assert.ok(stationFloor(-123, 2780) < 1);
});
test("valley navigation preserves district type", () => {
  for (let k = 0; k < 3; k++)
    assert.equal(
      district(Math.floor((valleyY(0, 620, k) + 16000) / 2000), k),
      0,
    );
});
