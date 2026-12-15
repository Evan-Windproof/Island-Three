import * as T from "three";
import { mat, city } from "./mesh";
import { random } from "./model";

export function grain(base: number, repeatX: number, repeatY: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!,
    rand = random();
  ctx.fillStyle = "#dadada";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 50000; i++) {
    ctx.fillStyle = rand() < 0.5 ? "#00000014" : "#ffffff55";
    ctx.fillRect(rand() * 256, rand() * 256, 1.4, 1.4);
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.anisotropy = 4;
  return mat(base, map);
}
export const asphalt = grain(0x50535a, 2, 420),
  concrete = grain(0xc7c4b9, 3, 500),
  soil = grain(0x958163, 1, 240);
export const water = mat(0x357d87);
water.roughness = 0.31;
const time = { value: 0 },
  quality = { value: 1 },
  sun = { value: 1 };
water.onBeforeCompile = (shader) => {
  Object.assign(shader.uniforms, { clockTime: time, quality, sun });
  shader.vertexShader =
    "varying vec2 surfacePosition;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\n surfacePosition=position.yz;",
    );
  shader.fragmentShader =
    "varying vec2 surfacePosition;uniform float clockTime,quality,sun;\n" +
    shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
 vec2 p=surfacePosition;
 float ripple=sin(p.x*1.7+p.y*2.1+clockTime)*.12;
 if(quality>0.) ripple+=.08*sin(p.x*4.-p.y*5.+clockTime*2.);
 if(quality>1.) ripple+=.05*sin(p.y*12.+p.x*6.-clockTime*3.);
 ripple*=1.-smoothstep(50.,550.,length(vViewPosition));
 float grazing=1.-abs(dot(normal,normalize(vViewPosition)));
 float fresnel=.04+.8*pow(clamp(grazing+ripple*.35,0.,1.),4.);
 vec3 sky=mix(vec3(.012,.022,.05),vec3(.38,.61,.77),sun);
 outgoingLight=mix(outgoingLight*(1.+ripple),sky,fresnel);
 #include <opaque_fragment>`,
    );
};
// Keep the window atlas aligned to real floor heights across differently scaled boxes.
city.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <map_fragment>",
    `
 #include <map_fragment>
 // Blue tinted towers use continuous curtain wall glazing.
 if(vColor.b>vColor.r*1.14){
   vec2 uv=fract(vMapUv*8.);
   float frame=max(step(.95,uv.x),step(.89,uv.y));
   vec3 glass=mix(vec3(.07,.14,.19),vec3(.33,.49,.58),.5+.5*sin(vMapUv.y*1.3+vMapUv.x*.9));
   diffuseColor.rgb=mix(glass,vec3(.53,.61,.62),frame);
 }
 `,
  );

  shader.vertexShader = shader.vertexShader.replace(
    "#include <uv_vertex>",
    `
 #include <uv_vertex>
 #ifdef USE_INSTANCING
 vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 if(abs(normal.x)<.5&&size.x>5.){
 vec2 face=vec2(dot(position.yz,vec2(size.y,size.z)),position.x*size.x);
 vMapUv=vec2(face.x,(.5-position.x)*size.x)/vec2(25.6,28.8);
 vEmissiveMapUv=vMapUv;
 }
 #endif`,
  );
};
const c = document.createElement("canvas");
c.width = c.height = 128;
const ctx = c.getContext("2d")!,
  grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
grad.addColorStop(0, "#fff");
grad.addColorStop(0.35, "#ffffff80");
grad.addColorStop(1, "#ffffff00");
ctx.fillStyle = grad;
ctx.fillRect(0, 0, 128, 128);
export const pool = new T.MeshBasicMaterial({
  map: new T.CanvasTexture(c),
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
  side: T.DoubleSide,
});
export const shade = new T.MeshBasicMaterial({
  map: pool.map,
  color: 0x191d20,
  transparent: true,
  opacity: 0.55,
  depthWrite: false,
  side: T.DoubleSide,
});
export const disc = new T.PlaneGeometry(2, 2).rotateX(Math.PI / 2);
export function environment(seconds: number, day: number, preset: number) {
  time.value = seconds;
  quality.value = preset;
  sun.value = day;
  pool.opacity = 0.55 * (1 - day);
  pool.visible = day < 0.99;
}
