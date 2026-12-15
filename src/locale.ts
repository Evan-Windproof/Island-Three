export let zh = false;
export function translate() {
  zh = !zh;
  document.documentElement.lang = zh ? "zh-Hans" : "en";
}
export const t = (s: string) => s.split("|")[+zh] ?? s.split("|")[0];
export const modes = [
  "Orbit|环绕",
  "Cutaway|剖视",
  "Walk|步行",
  "Fly|飞行",
  "Tour|导览",
];
export const panels = [
  "Destinations|目的地",
  "Layers|图层",
  "Simulation|模拟",
  "Graphics|画质",
  "Science|科学",
  "Controls|操作",
];
export const layerNames: Record<string, string> = {
  skin: "Pressure hull & glass|外壳和玻璃",
  frame: "Ribs & endcaps|框架和端盖",
  wings: "Sun mirrors|反射镜",
  ag: "Farm rings|农业环",
  dock: "Docks & bridges|船坞和桥梁",
  land: "Terrain & districts|地形与城区",
  transport: "Transit network|交通网络",
};
export const maps = [
  "Population|人口",
  "Housing|住宅",
  "Transit|交通",
  "Energy|能源",
  "Water|水循环",
  "Airflow|空气循环",
  "Agriculture|农业",
  "Industry|工业",
  "Gravity|重力",
  "Shelters|避难所",
  "Shielding|辐射屏蔽",
];
export const places: [string, number, number, string][] = [
  [
    "Meridian City|子午城",
    16,
    620,
    "Offices, shops and rooftop terraces surround the central boulevard.|中央大道两旁分布着办公楼、商店和屋顶露台。",
  ],
  [
    "Garden Quarter|花园社区",
    0,
    -1420,
    "Housing and tree-lined paths between the river and express rail.|河流和快轨之间的住宅与林荫步道。",
  ],
  [
    "Sunfield Farms|阳光农场",
    0,
    8620,
    "Crop rotations and sheltered hydroponics supplement the outer farms.|轮作农田和水培温室补充外部农场的产量。",
  ],
  [
    "Willow Reserve|柳林保护区",
    730,
    -3100,
    "A river widens into a lake at the edge of the forest.|河流在森林边缘汇成湖泊。",
  ],
  [
    "Central Station|中央车站",
    -123,
    2380,
    "Elevated trains run in both directions along the valley.|高架列车沿山谷双向运行。",
  ],
  [
    "Research Commons|科研园区",
    0,
    4640,
    "Public facilities, laboratories and emergency shelters.|公共设施、实验室与应急避难所。",
  ],
  [
    "Port Works|港口工业区",
    0,
    14640,
    "Process tanks and service halls near the endcap.|端盖附近的储罐与维修车间。",
  ],
  [
    "North Dock|北船坞",
    0,
    19100,
    "Stationary berths transfer cargo through rotating bearings.|固定泊位通过旋转轴承转运货物。",
  ],
  [
    "Solar Mirrors|太阳反射镜",
    0,
    8500,
    "Three hinged reflectors regulate daylight in each habitat.|每座居住舱的三面铰接反射镜调节日光。",
  ],
  [
    "Agricultural Ring|农业环",
    0,
    -15200,
    "Independent greenhouse modules share a service ring.|独立温室模块共用维护环。",
  ],
  [
    "Axis Lift|轴心电梯",
    0,
    -11565,
    "Radial transit links the valley to the low-gravity spine.|径向交通连接山谷与低重力轴心。",
  ],
];
export const science = `Island Three uses two counter-rotating habitats, each 32 km long and 8 km across. Three valleys alternate with three windows. Opposite spins balance angular momentum for equal mass distributions.|第三岛由两个长32公里、直径8公里的反向旋转居住舱组成，各有三个山谷和三个窗区。质量分布相同时角动量抵消。`;
export const notes =
  "One million residents, district plans and machinery are design assumptions. Mirror angle drives an approximate lighting model. Sky distances and apparent sizes are illustrative. Walking ignores Coriolis drift.|百万人口、分区与设备为设想。镜面角度控制近似照明。天体距离和视大小为示意。步行忽略科里奥利偏移。";
export const help =
  "Drag to orbit, right-drag to pan and scroll to zoom. In Walk or Fly click the scene for mouse look. Esc releases the pointer. Use WASD to move, Left Shift to sprint (6.5 m/s from 1.5 m/s) and Space to jump once per press. Fly with E / Q to rise or descend and scroll to change speed. Choose destinations from the map. Keys 1–5 switch cameras. H hides the interface.|拖动环绕，右键平移，滚轮缩放。步行或飞行时点击场景锁定鼠标，Esc 释放。WASD 移动，左 Shift 冲刺（从 1.5 到 6.5 米/秒），每按一次空格跳跃一次。飞行时 E / Q 升降，滚轮调速。地图选择目的地。数字 1–5 切换相机。H 隐藏界面。";
