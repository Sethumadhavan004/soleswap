import * as THREE from "three";
import { MODE_TINTS, type ColourMode, type Tint } from "./options";

/** Everything about how the live shoe LOOKS. The model file only carries shapes, names and baked shadows. */

/** Shared by every colour-changing part, so one number drives the whole colour wave. */
export const wave = { uOrigin: { value: new THREE.Vector3(-0.9, 0.4, 0.4) }, uRadius: { value: 10 } };

type Opts = THREE.MeshPhysicalMaterialParameters & {
  /** Which colour of the mode this part takes. Leave out for parts that never change. */
  part?: keyof Tint;
  tex?: string; scale?: [number, number];
  /** How deep the texture looks, and how much darker its valleys are */
  depth?: number; dark?: number;
  /** Lime paint inside the large engraved S */
  paint?: string;
};

const loader = typeof document === "undefined" ? null : new THREE.TextureLoader();
const cache = new Map<string, THREE.Texture>();
function texture(name: string) {
  let t = cache.get(name);
  if (!t) {
    t = loader!.load(`textures/${name}.jpg`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    cache.set(name, t);
  }
  return t;
}

function make(mode: ColourMode, { part, tex, scale = [1, 1], depth = 1, dark = 0, paint, ...o }: Opts) {
  const m = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, vertexColors: true, ...o });
  if (part) { m.color.set("#ffffff"); m.userData = { part, from: new THREE.Color(MODE_TINTS[mode][part]), to: new THREE.Color(MODE_TINTS[mode][part]) }; }
  const u = {
    uTex: { value: tex ? texture(tex) : null }, uPaint: { value: paint ? texture(paint) : null },
    uDetail: { value: new THREE.Vector4(scale[0], scale[1], depth, dark) },
    uFrom: { value: m.userData.from }, uTo: { value: m.userData.to }, uToShoe: { value: new THREE.Matrix4() }, ...wave,
  };
  m.onBeforeCompile = (s) => {
    u.uToShoe.value = m.userData.toShoe ?? u.uToShoe.value;
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vShoe; uniform mat4 uToShoe;${tex ? "\nvarying vec2 vDetail; uniform vec4 uDetail;" : ""}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\nvShoe = (uToShoe * vec4(position, 1.0)).xyz;${tex ? "\nvDetail = (uv - 0.25) * 32.0 * uDetail.xy;" : ""}`);
    if (tex) s.vertexShader = "#define USE_UV\n" + s.vertexShader;
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vShoe; uniform vec3 uFrom, uTo, uOrigin; uniform float uRadius; float shade; float gone;
        ${tex ? `varying vec2 vDetail; uniform sampler2D uTex, uPaint; uniform vec4 uDetail; vec3 grain;
        mat3 frame(vec3 p, vec3 n, vec2 t) {
          vec3 a = dFdx(p), b = dFdy(p); vec2 c = dFdx(t), d = dFdy(t);
          vec3 x = cross(b, n), y = cross(n, a), T = x * c.x + y * d.x, B = x * c.y + y * d.y;
          float k = max(dot(T, T), dot(B, B)); k = k == 0.0 ? 0.0 : inversesqrt(k);
          return mat3(T * k, B * k, n);
        }` : ""}`)
      .replace("#include <color_fragment>", `
        // baked shadow: soft darkness where the light of a real room could not reach
        #ifdef USE_COLOR_ALPHA
        shade = mix(0.12, 1.0, smoothstep(0.02, 0.66, vColor.r));
        #else
        shade = 0.8;
        #endif
        ${part ? "gone = distance(vShoe, uOrigin); diffuseColor.rgb *= mix(uFrom, uTo, smoothstep(uRadius, uRadius - 0.12, gone));" : ""}
        ${tex ? "grain = texture2D(uTex, vDetail).rgb; diffuseColor.rgb *= 1.0 - uDetail.w * (1.0 - smoothstep(0.0, 0.7, grain.b));" : ""}
        ${paint ? "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.565, 1.0, 0.0), texture2D(uPaint, vDetail).r * 0.95);" : ""}
        diffuseColor.rgb *= mix(vec3(shade), vec3(1.0), shade * 0.25);`)
      .replace("#include <normal_fragment_maps>", tex ? `
        vec2 g = (grain.rg * 2.0 - 1.0) * uDetail.z; vec3 gn = normalize(vec3(g, sqrt(max(0.05, 1.0 - dot(g, g)))));
        normal = normalize(frame(-vViewPosition, normal, vDetail) * gn);` : "")
      .replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse *= shade; reflectedLight.indirectSpecular *= shade; reflectedLight.directSpecular *= shade;")
      .replace("#include <emissivemap_fragment>", part ? `
        totalEmissiveRadiance += vec3(0.56, 1.0, 0.0) * exp(-pow((gone - uRadius + 0.06) / 0.06, 2.0)) * step(0.02, uRadius) * 1.5;` : "");
  };
  m.customProgramCacheKey = () => [part ? 1 : 0, tex ? 1 : 0, paint ? 1 : 0].join();
  return m;
}

export function createMaterials(mode: ColourMode) {
  const f = (o: Opts) => make(mode, o);
  return {
    Knit: f({ part: "knit", roughness: 0.88, tex: "knit", depth: 0.9, dark: 0.78, sheen: 0.25, sheenRoughness: 0.5 }),
    Lining: f({ part: "lining", roughness: 0.95, tex: "knit", depth: 0.7, dark: 0.35 }),
    Leather: f({ part: "leather", roughness: 0.46, tex: "leather", scale: [2.2, 2.2], depth: 0.55, dark: 0.1, clearcoat: 0.08, clearcoatRoughness: 0.4 }),
    Thread: f({ part: "thread", roughness: 0.7, vertexColors: false }),
    Clip: f({ part: "clip", roughness: 0.2, metalness: 1, clearcoat: 0.5, clearcoatRoughness: 0.08 }),
    Lace: f({ part: "lace", roughness: 0.82, tex: "webbing", depth: 0.7, dark: 0.25 }),
    MarkTop: f({ part: "marktop", roughness: 0.16, metalness: 0.6, clearcoat: 0.6 }),
    Insole: f({ part: "insole", roughness: 0.9 }),
    Metal: f({ color: "#c9cbd2", roughness: 0.16, metalness: 1 }),
    MetalDark: f({ color: "#5a5c66", roughness: 0.28, metalness: 1 }),
    Webbing: f({ color: "#c6ff00", roughness: 0.7, tex: "webbing", scale: [2, 1], depth: 0.8, dark: 0.3 }),
    Lime: f({ color: "#c6ff00", roughness: 0.3, clearcoat: 0.4, emissive: "#c6ff00", emissiveIntensity: 0.12 }),
    ButtonGlow: f({ color: "#c6ff00", roughness: 0.3, emissive: "#c6ff00", emissiveIntensity: 0.7 }),
    Board: f({ color: "#1c1c20", roughness: 0.7 }),
    Carbon: f({ color: "#2a2b30", roughness: 0.3, metalness: 0.35, tex: "carbon", scale: [11, 4.2], depth: 0.7, dark: 0.8, clearcoat: 1, clearcoatRoughness: 0.06 }),
    Violet: f({ color: "#9b5cff", roughness: 0.22, metalness: 0.4, clearcoat: 0.7 }),
    CourtBody: f({ color: "#f1efe8", roughness: 0.48 }),
    CourtOut: f({ color: "#e9e7df", roughness: 0.5, tex: "out_Court", dark: 0.5, paint: "paint_Court" }),
    RunnerBody: f({ color: "#c0f500", roughness: 0.4, clearcoat: 0.15 }),
    RunnerOut: f({ color: "#1b1b1f", roughness: 0.5, tex: "out_Runner", dark: 0.5 }),
    TrailBody: f({ color: "#1f1f23", roughness: 0.55 }),
    TrailOut: f({ color: "#151518", roughness: 0.6, tex: "out_Trail", dark: 0.3 }),
    TrailLugs: f({ color: "#9b5cff", roughness: 0.45 }),
  } as Record<string, THREE.MeshPhysicalMaterial>;
}
export type ShoeMaterials = ReturnType<typeof createMaterials>;

/** Give every mesh in the loaded file its material, matched by name. */
export function dressShoe(root: THREE.Object3D, mats: ShoeMaterials) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert();
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const base = mats[(o.material as THREE.Material).name];
    if (!base) return;
    // Colour-changing parts need to know where they sit on the shoe, so each gets its own copy.
    if (base.userData.part) {
      const copy = make("white", {}); copy.copy(base); copy.userData = base.userData;
      const own = inv.clone().multiply(o.matrixWorld);
      copy.onBeforeCompile = (s, r) => { base.onBeforeCompile(s, r); s.uniforms.uToShoe = { value: own }; };
      copy.customProgramCacheKey = base.customProgramCacheKey;
      o.material = copy;
    } else o.material = base;
    o.castShadow = o.receiveShadow = true;
  });
}
