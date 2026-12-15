import { Walker } from "./walk";

import { Overlay } from "./overlays";
import "./style.css";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  Orbit,
  Box,
  Footprints,
  Send,
  Route,
  MapPinned,
  Layers,
  SlidersHorizontal,
  Settings,
  Info,
  CircleHelp,
  Maximize,
  Languages,
  Pause,
  Play,
  Sun,
  Moon,
  RotateCcw,
  X,
  Mouse,
  Move,
  ZoomIn,
  MapPin,
  createElement,
  type IconNode,
} from "lucide";
import {
  config,
  R,
  W,
  point,
  spin,
  gravity,
  period,
  light,
  clamp,
  river,
  width,
  stationFloor,
  valleyY,
  surface,
} from "./model";
import { V, city, lit } from "./mesh";
import { station, sky, layers, mirrors, ships } from "./orbit";
import { blocked, environment, cityscape, updateCity } from "./city";
import {
  zh,
  translate,
  t,
  places,
  modes,
  panels,
  layerNames,
  maps,
  science,
  help,
  notes,
} from "./locale";
const el = (q: string) => document.querySelector<HTMLElement>(q)!;
const canvas = el("#world") as HTMLCanvasElement;
const renderer = new T.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "high-performance",
});
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(46, 1, 10, 600000);
scene.background = new T.Color(0x040810);
sky(scene);
const stations = [0, 1].map((id) => station(scene, id));
stations.forEach(({ spin }, id) => cityscape(spin, id));
camera.up.set(0, 0, 1);
const control = new OrbitControls(camera, canvas);
control.minDistance = 60;
control.maxDistance = 150000;
control.enableDamping = true;
let bob = false,
  sprintFov = false,
  shadowSize = 0;
let valley = 0,
  mode = 0,
  id = 0,
  poi = -1,
  panel = -1,
  overlay = -1,
  preset = 1,
  resolution = 0.85;
let hour = 12,
  rate = 1,
  paused = false,
  rotating = true,
  seconds = 0,
  rotation = 0,
  cycle = 60;
let s = 0,
  y = 620,
  h = 1.8,
  walker = new Walker(),
  yaw = 0,
  pitch = 0.12,
  speed = 300,
  velocity = 0,
  flight = new V(),
  tour = 0,
  stop = -1;
let focus = -1,
  inside = false,
  transition = 0,
  oldPos = new V(),
  oldQ = new T.Quaternion();
const keys = new Set<string>(),
  axis = new V(0, 1, 0),
  zUp = new V(0, 0, 1);
const current = () => stations[id].spin;
function size() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5) * resolution);
  renderer.setSize(innerWidth, innerHeight, false);
}
addEventListener("resize", size);
size();
function blend() {
  oldPos.copy(camera.position);
  oldQ.copy(camera.quaternion);
  transition = 0.82;
}
function orbitAt(target: T.Vector3, delta: T.Vector3) {
  camera.up.copy(zUp);
  control.target.copy(target);
  camera.position.copy(target).add(delta);
  control.enabled = mode < 2;
  control.update();
}
function visible(name: string, on: boolean) {
  layers[name].forEach((g) => (g.visible = on));
}
function navigate(next: number, destination = -1, which = -1, animate = true) {
  if (animate) blend();
  if (panel === 6) panel = -1;
  if (document.pointerLockElement) document.exitPointerLock();
  mode = next;
  focus = which;
  poi = destination;
  control.enabled = false;
  for (let name of ["skin", "frame", "wings"]) visible(name, mode !== 1);
  if (mode === 4) {
    valley = 0;
    tour = 0;
    stop = -1;
  }
  if (mode < 2) {
    let target =
      which < 0 && mode === 0
        ? new V()
        : current().position.clone().add(stations[id].base.position);
    let distance = mode === 1 ? 37800 : which < 0 ? 71400 : 43000;
    if (destination >= 0) {
      target.y = places[destination][2];
      distance = destination === 7 ? 7800 : 17500;
    }
    orbitAt(
      target,
      new V(0.87, 0.65, 0.77)
        .normalize()
        .multiplyScalar(distance * Math.max(1, 1.32 / camera.aspect)),
    );
  } else if (mode < 4) {
    if (destination < 0 && mode === 2) poi = 0;
    let place = places[Math.max(0, poi)];
    s = place[1];
    y = valleyY(poi, place[2], valley);
    if (poi === 3) s = river(y) - width(y) - 3;
    yaw = poi === 3 ? 1.18 : poi === 4 ? -0.27 : 0.1;
    pitch = poi === 3 ? 0.035 : 0.105;
    h = ground() + config.eye;
    walker = new Walker();
    flight = point(s, y, poi < 0 ? 1150 : 190);
    if (mode === 3) {
      pitch = -0.34;
      yaw = 0.46;
      flight.y -= 2300;
    }
  }
  renderUI();
}
function ground() {
  return stationFloor(s, y);
}
function look(pos: T.Vector3, dir: T.Vector3, up: T.Vector3) {
  camera.position.copy(current().localToWorld(pos.clone()));
  camera.up.copy(up.transformDirection(current().matrixWorld));
  camera.lookAt(
    camera.position.clone().add(dir.transformDirection(current().matrixWorld)),
  );
}
function pilot(dt: number) {
  const down = (k: string) => Number(keys.has(k)),
    walk = mode === 2;
  let forward = down("KeyW") - down("KeyS"),
    right = down("KeyD") - down("KeyA"),
    rise = down("KeyE") - down("KeyQ");
  const sprint = !!(down("ShiftLeft") || down("ShiftRight"));
  const step =
    (dt * speed * (sprint ? 4 : 1)) /
    Math.max(1, Math.hypot(forward, right, rise));
  if (walk) {
    const move = walker.move(dt, s, y, h, yaw, right, forward, sprint, (a, b) =>
      blocked(id, valley, a, b),
    );
    s = move.s;
    y = move.y;
    h = move.h;
    velocity = move.speed;
  }
  const a = walk ? (s + valley * 2 * W) / R : 0,
    up = new V(-Math.cos(a), 0, -Math.sin(a)),
    side = new V(-Math.sin(a), 0, Math.cos(a));
  let dir = axis
    .clone()
    .multiplyScalar(Math.cos(yaw))
    .addScaledVector(side, Math.sin(yaw));
  let strafe = dir.clone().cross(up);
  dir.multiplyScalar(Math.cos(pitch)).addScaledVector(up, Math.sin(pitch));
  if (!walk)
    flight
      .addScaledVector(dir, step * forward)
      .addScaledVector(strafe, step * right)
      .addScaledVector(up, step * rise);
  look(
    walk
      ? point(
          s + valley * 2 * W,
          y,
          h +
            (bob
              ? Math.sin(walker.phase) *
                walker.stride *
                (0.018 + 0.014 * walker.boost)
              : 0),
        )
      : flight,
    dir,
    up,
  );
}
const itinerary = [-1, 0, 1, 2, 3, 4, 7, 8, 9];
function guide(dt: number) {
  tour += dt;
  let n = Math.floor(tour / 9) % itinerary.length,
    u = (tour % 9) / 9;
  if (stop !== n) {
    blend();
    stop = n;
    poi = itinerary[n];
    caption();
  }
  if (!n) orbitAt(new V(), new V(49000, 33000 - 18000 * u, 24000));
  else if (poi < 7) {
    let [, a, b] = places[poi];
    look(
      point(a, b - 560 + u * 700, 235 - 160 * u),
      new V(0, 1, poi === 3 ? 0.5 : 0.2).add(new V(0.27, 0, 0)),
      new V(-1, 0, -a / R),
    );
  } else {
    let target = stations[id].base.position.clone();
    target.y = places[poi][2];
    orbitAt(target, new V(poi === 7 ? 4400 : 14300, 4900, 6000 - 10000 * u));
  }
}
function visit(i: number) {
  panel = -1;
  navigate(i >= 7 && i < 10 ? 0 : 2, i, id);
}
canvas.onmousedown = (e) => {
  if (mode === 2 || mode === 3) canvas.requestPointerLock()?.catch(() => {});
};
document.addEventListener("mousemove", (e) => {
  if (
    (mode === 2 || mode === 3) &&
    (document.pointerLockElement || (e.buttons && e.target === canvas))
  ) {
    yaw += e.movementX * 0.002;
    pitch = clamp(pitch - e.movementY * 0.002, -1.53, 1.53);
  }
});
canvas.addEventListener("wheel", (e) => {
  if (mode === 3) speed = clamp(speed * Math.exp(-e.deltaY * 0.002), 2, 6000);
});
addEventListener("keydown", (e) => {
  if (
    e.target instanceof HTMLInputElement ||
    e.target instanceof HTMLSelectElement
  )
    return;
  if (e.code === "Space" && mode === 2 && !e.repeat) walker.jump = true;
  keys.add(e.code);
  if (e.code === "Space") e.preventDefault();
  if (/^[1-5]$/.test(e.key)) navigate(+e.key - 1);
  if (e.code === "KeyH") document.body.classList.toggle("off");
  if (e.code === "Escape") {
    panel = -1;
    renderUI();
  }
});
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("blur", () => keys.clear());
const icon = (i: IconNode) =>
  createElement(i, { "stroke-width": 1.7 }).outerHTML;
function button(
  i: IconNode,
  label: string,
  action: string,
  on = false,
  show = false,
) {
  return `<button data-act="${action}" title="${t(label)}" aria-label="${t(label)}" class="${on ? "on" : ""}">${icon(i)}${show ? "<span>" + t(label) + "</span>" : ""}</button>`;
}
const modeIcons = [Orbit, Box, Footprints, Send, Route],
  tools = [MapPinned, Layers, SlidersHorizontal, Settings, Info, CircleHelp];
function caption() {
  let title =
    poi >= 0
      ? t(places[poi][0])
      : mode === 1
        ? t("Engineering cutaway|工程剖视")
        : mode === 3
          ? t("Free flight|自由飞行")
          : focus >= 0
            ? t("Cylinder |圆筒 ") + (id ? "B" : "A")
            : t("Settlement overview|聚居地全景");
  el("section").innerHTML =
    `<small>${t("Earth–Moon L5|地月 L5")} &nbsp; / &nbsp; ${mode === 4 ? t("Guided tour|导览") : t("Island Three|第三岛")}</small><h1>${title}</h1><div class="row">${
      mode === 2
        ? t(
            "WASD Walk · Left Shift Sprint · Space Jump · Click to look|WASD 步行 · 左 Shift 冲刺 · 空格跳跃 · 点击观察",
          )
        : mode === 3
          ? t(
              "WASD Move　·　Click to look　·　Shift Boost|WASD 移动　·　点击观察　·　Shift 加速",
            )
          : mode === 4
            ? ""
            : [
                [Mouse, "Drag to orbit|拖动环绕"],
                [Move, "Right-drag to pan|右键平移"],
                [ZoomIn, "Scroll to zoom|滚轮缩放"],
              ]
                .map(
                  ([i, l]) =>
                    "<span>" + icon(i as IconNode) + t(l as string) + "</span>",
                )
                .join("")
    }</div>`;
}
function options(items: string[], active: number) {
  return items
    .map(
      (s, i) =>
        `<option value="${i}" ${i === active ? "selected" : ""}>${t(s)}</option>`,
    )
    .join("");
}
const toggle = (label: string, key: string, on: boolean) =>
  `<label>${t(label)}<input type="checkbox" data-toggle="${key}" ${on ? "checked" : ""}></label>`;
function drawer() {
  let aside = el("aside");
  aside.hidden = panel < 0;
  if (panel < 0) return;
  let content = "";
  if (panel === 0)
    content = `<div class="row"><button data-act="all">${t("Overview|全景")}</button>${[0, 1].map((i) => `<button class="${i === id ? "on" : ""}" data-act="c${i}">${t("Habitat|舱")} ${i ? "B" : "A"}</button>`).join("")}</div><select id="valley">${options(["Valley 1|山谷 1", "Valley 2|山谷 2", "Valley 3|山谷 3"], valley)}</select><div class="map"><b></b>${places.map(([l, , y], i) => `<button data-act="p${i}" title="${t(l)}" style="left:${50 + valleyY(i, y, valley) / 400}%"></button>`).join("")}</div><input type="search" placeholder="${t("Search destinations|搜索目的地")}">${places.map(([l, , , d], i) => `<button class="place" data-act="p${i}" title="${t(d)}">${icon(MapPin)}${t(l)}</button>`).join("")}`;
  if (panel === 1)
    content =
      Object.keys(layers)
        .map((k) => toggle(layerNames[k], k, layers[k][0].visible))
        .join("") +
      toggle("Rotation axis|旋转轴", "axis", axes.visible) +
      `<hr><p>${t("Conceptual overlay|概念图层")}</p><select id="overlay">${options(["Off|关闭", ...maps], overlay + 1)}</select>`;
  if (panel === 2)
    content =
      toggle("Cylinder rotation|圆筒旋转", "rotate", rotating) +
      `<p>${t("Local seconds per simulated second|每模拟秒对应的本地秒数")}</p><select id="cycle">${[1, 60, 600, 3600].map((n) => `<option ${cycle === n ? "selected" : ""}>${n}</option>`).join("")}</select><button data-act="reset">${icon(RotateCcw)}${t("Restore defaults|重置")}</button>`;
  if (panel === 3)
    content =
      `<select id="preset">${options(["Low|低", "Medium|中", "High|高", "Ultra|极高"], preset)}</select><label>${t("Resolution|分辨率")}<input id="resolution" type="range" min=".4" max="1.5" step=".05" value="${resolution}"></label>` +
      toggle("Head bob|步伐起伏", "bob", bob) +
      toggle("Sprint field of view|冲刺视野变化", "fov", sprintFov) +
      (preset >= 2
        ? `<label>${t("Shadows|阴影")}<select id="shadow">${[0, 512, 1024, 2048].map((n) => `<option value="${n}" ${n === shadowSize ? "selected" : ""}>${n || t("Off|关闭")}</option>`).join("")}</select></label>`
        : "");
  if (panel === 4)
    content = `<p>${t(science)}</p><div class="mono">ω = √(9.80665 / 4000)<br>T = ${period.toFixed(2)} s · ${(60 / period).toFixed(3)} RPM<br>a = ω²r</div><p>${t(notes)}</p><a href="https://nss.org/o-neill-cylinder-space-settlement/" target="_blank">National Space Society ↗</a>`;
  if (panel === 5) content = "<p>" + t(help) + "</p>";
  if (panel === 6) content = "<p>" + t(places[poi][3]) + "</p>";
  aside.innerHTML =
    `<summary>${panel === 6 ? t(places[poi][0]) : t(panels[panel])}${button(X, "Close|关闭", "close")}</summary>` +
    content;
}
function renderUI() {
  el("header").innerHTML =
    `<strong><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" transform="rotate(-39)"><circle cx="20" cy="20" r="14"/><ellipse cx="20" cy="20" rx="20" ry="6"/><path d="M8 13h24M8 27h24"/></svg>Island Three</strong><main>${modeIcons.map((i, n) => button(i, modes[n], "m" + n, n === mode, true)).join("")}</main><div class="row">${button(Languages, "中文 / English", "lang")}${button(Maximize, "Fullscreen|全屏", "full")}</div>`;
  el("nav").innerHTML = tools
    .map(
      (i, n) =>
        (n === 4 ? "<hr>" : "") + button(i, panels[n], "d" + n, n === panel),
    )
    .join("");
  el("article").innerHTML =
    button(
      paused ? Play : Pause,
      paused ? "Resume|继续" : "Pause|暂停",
      "pause",
    ) +
    `<select id="rate" aria-label="×">${[0.1, 1, 5, 20, 100].map((n) => `<option value="${n}" ${n === rate ? "selected" : ""}>${n}×</option>`).join("")}</select><span id="sun"></span><time></time><input type="range" id="hour" min="0" max="23.99" step=".01" value="${hour}" aria-label="${t("Local time|本地时间")}">`;
  caption();
  drawer();
  clock();
  markers();
}
document.onclick = (e) => {
  let b = (e.target as HTMLElement).closest("button"),
    a = b?.dataset.act;
  if (!a) return;
  b?.blur();
  let n = +a.slice(1);
  if (a === "lang") translate();
  else if (a === "full") {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  } else if (a === "pause") paused = !paused;
  else if (a === "reset") {
    hour = 12;
    cycle = 60;
    rate = 1;
    rotating = true;
    paused = false;
  } else if (a === "close") panel = -1;
  else if (a === "all") {
    navigate(0);
    return;
  } else if (a[0] === "d") panel = panel === n ? -1 : n;
  else if (a[0] === "m") {
    panel = -1;
    navigate(n);
    return;
  } else if (a[0] === "c") {
    id = n;
    navigate(0, -1, n);
    return;
  } else if (a[0] === "p") {
    visit(n);
    panel = 6;
  }
  renderUI();
};
document.oninput = (e) => {
  const input = e.target as HTMLInputElement,
    v = +input.value,
    k = input.dataset.toggle;
  if (input.id === "shadow") shadowSize = v;
  else if (k === "bob") bob = input.checked;
  else if (k === "fov") sprintFov = input.checked;
  else if (k === "rotate") rotating = input.checked;
  else if (k === "axis") axes.visible = input.checked;
  else if (k) visible(k, input.checked);
  if (input.id === "valley") {
    valley = v;
    if (mode === 2) navigate(2, poi);
    else drawer();
  }
  if (input.id === "hour") {
    hour = v;
    clock();
  }
  if (input.id === "rate") rate = v;
  if (input.id === "cycle") cycle = v;
  if (input.id === "overlay") {
    overlay = v - 1;
    markers();
  }
  if (input.id === "resolution") {
    resolution = v;
    size();
  }
  if (input.id === "preset") {
    preset = v;
    shadowSize = [0, 0, 1024, 2048][v];
    resolution = [0.58, 0.85, 1, 1.3][v];
    size();
    drawer();
  }
  if (input.type === "search")
    document
      .querySelectorAll<HTMLElement>(".place")
      .forEach(
        (b) =>
          (b.hidden = !b
            .textContent!.toLowerCase()
            .includes(input.value.toLowerCase())),
      );
};
function clock() {
  el("time").textContent = [Math.floor(hour), Math.floor(hour * 60) % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  el("#sun").innerHTML = icon(light(hour) > 0.1 ? Sun : Moon);
  if (!el("#hour").matches(":active"))
    (el("#hour") as HTMLInputElement).value = String(hour);
}
const axes = new T.Group();
scene.add(axes);
axes.visible = false;
for (let st of stations)
  axes.add(
    new T.ArrowHelper(
      axis,
      new V(0, -23000, st.base.position.z),
      46000,
      0xffac56,
      1500,
      650,
    ),
  );
const diagrams = new Overlay();
const routes = [
  [0, 1, 5],
  [1],
  [4, 7, 10],
  [8],
  [3],
  [3, 5],
  [2, 9],
  [6],
  [0, 10],
  [5],
  [6, 1],
];
function markers() {
  diagrams.draw(current(), overlay);
  el("#markers").innerHTML =
    overlay < 0
      ? ""
      : routes[overlay]
          .map(
            (i) =>
              `<button data-act="p${i}">${t(maps[overlay])} · ${overlay === 0 ? ["45%", "40%", "15%"][routes[overlay].indexOf(i)] : overlay === 8 ? (i ? "0 g" : "1 g") : t(places[i][0])}</button>`,
          )
          .join("");
}
function project() {
  if (overlay < 0) return;
  Array.from(el("#markers").children).forEach((child, j) => {
    let b = child as HTMLElement,
      i = routes[overlay][j],
      [, a, y] = places[i];
    let p = current()
      .localToWorld(
        point(
          a + 2 * W * valley,
          valleyY(i, y, valley),
          i === 7 || i === 10 ? 4000 : i === 8 ? -3100 : i === 9 ? -2800 : 320,
        ),
      )
      .project(camera);
    b.style.display = Math.abs(p.z) > 1 ? "none" : "flex";
    b.style.left = (p.x + 1) * 50 + "%";
    b.style.top = (1 - p.y) * 50 + "%";
  });
}
const fill = new T.HemisphereLight(0xf4fbff, 0xffebd6, 1);
scene.add(fill);
const interiorSun = new T.DirectionalLight(0xffecd1, 2);
const exterior = scene.children.filter(
  (o) => o instanceof T.Light && o !== fill,
);
const lamp = new T.PointLight(0xffd09b, 0, 24);
scene.add(interiorSun, interiorSun.target, lamp);
renderer.shadowMap.type = T.PCFShadowMap;
Object.assign(interiorSun.shadow.camera, {
  left: -110,
  right: 110,
  bottom: -110,
  top: 110,
  near: 1,
  far: 700,
});
interiorSun.shadow.camera.updateProjectionMatrix();
interiorSun.shadow.normalBias = 0.18;

let last = performance.now(),
  sample = last,
  count = 0,
  fps = 0;
function frame(now: number) {
  let elapsed = (now - last) / 1000,
    dt = clamp(elapsed, 0.001, 0.1);
  last = now;
  count++;
  let tick = paused ? 0 : elapsed * rate;
  seconds += tick;
  if (rotating) rotation += tick;
  hour = (hour + (tick * cycle) / 3600) % 24;
  let daylight = light(hour);
  stations.forEach(({ spin: g }, i) => (g.rotation.y = spin(rotation, i)));
  mirrors.forEach((m) => (m.rotation.z = -0.012 - daylight * 0.178));
  ships.forEach((ship, i) =>
    ship.position.set(
      1450 * Math.sin(i * 6.8),
      19500 + ((i * 1733 + seconds * 65) % 10000),
      1700 * Math.cos(i * 4),
    ),
  );
  if (mode < 2) control.update();
  else if (mode === 4) guide(dt);
  else pilot(mode === 2 ? clamp(elapsed, 0.001, 1) : dt);
  const desiredFov = 46 + (mode === 2 && sprintFov ? walker.boost * 3 : 0);
  if (Math.abs(camera.fov - desiredFov) > 0.001) {
    camera.fov = desiredFov;
    camera.updateProjectionMatrix();
  }
  const target = camera.position.clone(),
    q = camera.quaternion.clone();
  if (transition > 0) {
    transition = Math.max(0, transition - dt);
    let u = T.MathUtils.smoothstep(transition, 0, 0.82);
    camera.position.lerp(oldPos, u);
    camera.quaternion.slerp(oldQ, u);
  }
  const local = current().worldToLocal(camera.position.clone()),
    r = Math.hypot(local.x, local.z);
  inside = r < 4150 && Math.abs(local.y) < 16100;
  let detail = inside || mode === 1 || r < 9200 || !layers.skin[id].visible;
  stations.forEach(
    (st, i) => (st.base.visible = !(inside || mode === 1) || i === id),
  );
  updateCity(id, local, seconds, preset, detail, mode === 1);
  layers.land.forEach((g, i) => {
    g.children.forEach((o, k) => {
      o.visible =
        i === id && mode === 1
          ? Math.cos((k * Math.PI * 2) / 3 - Math.atan2(local.z, local.x)) < 0.5
          : !inside || i === id;
    });
  });
  fill.intensity = inside ? 0.18 + daylight * 1.42 : 0;
  interiorSun.intensity = inside ? daylight * 2 : 0;

  environment(seconds, daylight, preset);
  lamp.intensity = 0;
  if (inside && mode === 2 && preset > 1 && daylight < 1 && Math.abs(s) < 32) {
    const blockY = Math.floor(y / 200) * 200 + 34;
    const nearest = blockY + 37 * clamp(Math.round((y - blockY) / 37), 0, 4);
    lamp.position.copy(
      current().localToWorld(
        point((s < 0 ? -10.8 : 10.8) + valley * 2 * W, nearest, 7.3),
      ),
    );
    lamp.intensity =
      (1 - daylight) * 80 * clamp(1 - Math.abs(nearest - y) / 18, 0, 1);
  }
  const shadows = inside && shadowSize > 0 && daylight > 0.08;
  renderer.shadowMap.enabled = interiorSun.castShadow = shadows;
  if (shadows && interiorSun.shadow.mapSize.x !== shadowSize) {
    interiorSun.shadow.map?.dispose();
    interiorSun.shadow.map = null;
    interiorSun.shadow.mapSize.setScalar(shadowSize);
  }
  interiorSun.target.position.copy(camera.position);
  interiorSun.position
    .set(-1, 0.65, -0.4)
    .applyAxisAngle(axis, (-valley * 2 * W) / R)
    .applyQuaternion(current().quaternion)
    .multiplyScalar(260)
    .add(camera.position);
  exterior.forEach((o) => (o.visible = !inside));
  city.emissive.setHex(0xffaf59);
  city.emissiveIntensity = inside ? (1 - daylight) * 0.52 : 0;
  lit.color.setHex(inside && daylight < 0.55 ? 0xffd891 : 0xd6c5ac);
  scene.background = new T.Color(0x040810).lerp(
    new T.Color(0x85b6d2),
    inside ? daylight : 0,
  );
  scene.fog = inside
    ? new T.FogExp2(
        new T.Color(0x10172a).lerp(new T.Color(0xacc4d4), daylight),
        0.00006,
      )
    : null;
  let near = inside ? (r < 3940 ? 3 : 0.3) : detail ? 2 : 40;
  if (camera.near !== near) {
    camera.near = near;
    camera.updateProjectionMatrix();
  }
  diagrams.update(seconds);
  renderer.render(scene, camera);
  project();
  if (now - sample > 450) {
    fps = Math.round((count * 1000) / (now - sample));
    count = 0;
    sample = now;
    clock();
    let p = surface(local),
      g = inside ? gravity(r) / config.g : 0;
    el("footer").innerHTML =
      `<div class="row"><span><i></i>${fps} FPS</span><span class="hide">XYZ　${camera.position
        .toArray()
        .map((v) => Math.round(v))
        .join(
          "　",
        )} m</span></div><div class="row"><span>${t("ALT|高度")} ${Math.round(Math.hypot(p.h, Math.max(0, Math.abs(p.y) - 16000)))} m</span><span>${g.toFixed(3)} g</span><span>${mode === 3 ? speed.toFixed(0) : mode === 2 ? velocity.toFixed(1) : 0} m/s</span><span class="hide">${rotating && !paused ? "±0.473" : "0"} RPM</span></div>`;
    let pin = document.querySelector<HTMLElement>(".map b");
    if (pin) pin.style.left = clamp(50 + local.y / 400, 0, 100) + "%";
  }
  camera.position.copy(target);
  camera.quaternion.copy(q);
  requestAnimationFrame(frame);
}
navigate(0, -1, -1, false);
requestAnimationFrame(frame);
