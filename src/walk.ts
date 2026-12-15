import { clamp, config, gravity, R, stationFloor, W } from "./model";
export type Footprint = { s: number; y: number; w: number; l: number };
export function intersects(block: Footprint, s: number, y: number) {
  return (
    Math.abs(block.s - s) < block.w / 2 + 0.45 &&
    Math.abs(block.y - y) < block.l / 2 + 0.45
  );
}
export class Walker {
  vs = 0;
  vy = 0;
  vertical = 0;
  phase = 0;
  stride = 0;
  boost = 0;
  jump = false;
  move(
    dt: number,
    s: number,
    y: number,
    h: number,
    yaw: number,
    right: number,
    forward: number,
    sprint: boolean,
    blocked: (s: number, y: number) => boolean,
  ) {
    const target = sprint ? config.sprint : config.walk;
    const scale = target / Math.max(1, Math.hypot(right, forward));
    const ds = scale * (right * Math.cos(yaw) + forward * Math.sin(yaw));
    const dy = scale * (forward * Math.cos(yaw) - right * Math.sin(yaw));
    // Integrate in small steps even when a render frame stalls.
    const count = Math.ceil(dt * 120),
      step = dt / count;
    const response = 1 - Math.exp(-step * 10);
    for (let i = 0; i < count; i++) {
      const floor = stationFloor(s, y) + config.eye;
      if (this.jump && h <= floor + 0.001) this.vertical = 3.65;
      this.jump = false;
      this.vs += (ds - this.vs) * response;
      this.vy += (dy - this.vy) * response;
      const nextS = clamp(s + this.vs * step, -W / 2 + 4, W / 2 - 4);
      const nextY = clamp(y + this.vy * step, -15990, 15990);
      if (!blocked(nextS, y) && stationFloor(nextS, y) + config.eye < h + 0.85)
        s = nextS;
      else this.vs = 0;
      if (!blocked(s, nextY) && stationFloor(s, nextY) + config.eye < h + 0.85)
        y = nextY;
      else this.vy = 0;
      const base = stationFloor(s, y) + config.eye;
      this.vertical -= gravity(R - h) * step;
      h += this.vertical * step;
      if (h <= base || (this.vertical < 0 && h - base < 0.08)) {
        h = base;
        this.vertical = 0;
      }
      const speed = Math.hypot(this.vs, this.vy);
      this.stride +=
        (Math.min(1, speed / config.walk) * Number(h === base) - this.stride) *
        response;
      this.boost +=
        (clamp((speed - config.walk) / (config.sprint - config.walk), 0, 1) -
          this.boost) *
        response;
      this.phase += step * (7 + speed * 2) * this.stride;
    }
    return { s, y, h, speed: Math.hypot(this.vs, this.vy) };
  }
}
