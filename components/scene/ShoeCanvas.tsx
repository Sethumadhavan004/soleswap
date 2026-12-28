"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei/core/AdaptiveDpr";
import { Html } from "@react-three/drei/web/Html";
import gsap from "gsap";
import { parts as PARTS, type PartId } from "@/lib/content";
import { ENV_INTENSITY, KEY_LIGHT, studioEnvironment } from "@/lib/lighting";
import { MODE_TINTS, SOLES, type SoleId } from "@/lib/options";
import { createMaterials, dressShoe, wave } from "@/lib/shoe-materials";
import { reducedMotion, useShoe } from "@/lib/store";
import { SCENES, TRACK, apartAt, parts, ramp } from "@/lib/timeline";
import { MeshoptDecoder } from "@/lib/vendor/meshopt-decoder";

const MODEL_URL = "models/soleswap.glb";
const MODEL_BYTES = 2_200_000;
const onProgress = (e: ProgressEvent) => useShoe.setState({ progress: Math.min(100, (e.loaded / (e.total || MODEL_BYTES)) * 100) });
const setup = (l: GLTFLoader) => { l.setMeshoptDecoder(MeshoptDecoder as never); };

type Layer = RefObject<HTMLDivElement | null>;
/** How far each part travels when the shoe is fully apart */
const TRAVEL = { upper: 0.84, frame: 0.2, sole: -0.46, tread: -0.17, button: 0.3 };
/** The best angle for each scene */
const ANGLE = [{ yaw: -0.42, pitch: 0.12, roll: 0.07 }, { yaw: -0.6, pitch: 0.3, roll: 0 }, { yaw: -0.34, pitch: 0.12, roll: 0 }];

function Lighting() {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const map = studioEnvironment(gl);
    scene.environment = map; scene.environmentIntensity = ENV_INTENSITY;
    return () => { scene.environment = null; map.dispose(); };
  }, [gl, scene]);
  return (
    <directionalLight position={KEY_LIGHT.position} intensity={KEY_LIGHT.intensity} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.025} shadow-radius={5}
      shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} shadow-camera-near={1} shadow-camera-far={14} />
  );
}

const PIN: Record<PartId, [number, number, number]> = { upper: [0.95, 0.42, 0.3], button: [0, 0.04, 0.03], connector: [0.62, 0.12, 0.38], sole: [1.0, 0.1, 0.42] };

function Hotspot({ id, layer, pin }: { id: PartId; layer: Layer; pin: RefObject<HTMLButtonElement | null> }) {
  const active = useShoe((s) => s.part === id);
  return (
    <Html portal={layer as RefObject<HTMLElement>} position={PIN[id]} zIndexRange={[20, 10]} style={{ pointerEvents: "none" }}>
      <button ref={pin} type="button" className="hotspot" data-active={active} onClick={() => { useShoe.setState({ part: id }); useShoe.getState().touch(); }}>
        <i /><span>{PARTS.find((p) => p.id === id)!.name}</span>
      </button>
    </Html>
  );
}

function Shoe({ track, layer }: { track: Layer; layer: Layer }) {
  const { scene: file } = useLoader(GLTFLoader, MODEL_URL, setup, onProgress);
  const size = useThree((s) => s.size), viewport = useThree((s) => s.viewport);
  const { mode, sole, beat } = useShoe();
  const still = useMemo(reducedMotion, []);

  // Give the file its materials once, and remember the parts we will move.
  const rig = useMemo(() => {
    const root = file.clone(true), mats = createMaterials(useShoe.getState().mode);
    dressShoe(root, mats);
    const get = (n: string) => root.getObjectByName(n)!;
    const button = get("ColourButton"), out = new THREE.Vector3(-0.25, 0.04, 0.96);
    const locks: { o: THREE.Object3D; home: THREE.Vector3; dir: THREE.Vector3 }[] = [];
    get("Connector").children.forEach((o) => { const d = o.userData.dir as number[] | undefined; if (d) locks.push({ o, home: o.position.clone(), dir: new THREE.Vector3(...d) }); });
    const soles = Object.fromEntries(SOLES.map((id) => [id, get(`Sole_${id}`)])) as Record<SoleId, THREE.Object3D>;
    const treads = Object.values(soles).flatMap((s) => s.children.filter((c) => /_Out|_Lugs/.test(c.name))).map((o) => ({ o, y: o.position.y }));
    return { root, mats, upper: get("Upper"), frame: get("Connector"), soles, treads, locks, button, cap: get("Button_Cap"), home: button.position.clone(), out };
  }, [file]);

  const place = useRef<THREE.Group>(null!), turn = useRef<THREE.Group>(null!), centre = useRef<THREE.Group>(null!);
  const pinU = useRef<THREE.Group>(null!), pinB = useRef<THREE.Group>(null!), pinF = useRef<THREE.Group>(null!), pinS = useRef<THREE.Group>(null!);
  const hot = { upper: useRef<HTMLButtonElement>(null), button: useRef<HTMLButtonElement>(null), connector: useRef<HTMLButtonElement>(null), sole: useRef<HTMLButtonElement>(null) };
  const g = useRef({ yaw: 0, pitch: 0, vy: 0, zoom: 1, lift: 0, press: 0, kick: 0, enter: still ? 1 : 0, e: 0, p: 0, idle: 9 });
  const swap = useRef<{ from: SoleId | null; to: SoleId; t: number }>({ from: null, to: useShoe.getState().sole, t: 1 });
  const slots = useRef<{ x: number; y: number; w: number; h: number }[]>([]);

  // The page decides where the shoe goes: each scene has an empty box (data-slot) and the shoe fits itself into it.
  useEffect(() => {
    const pinned = layer.current!.parentElement!;
    const read = () => {
      const b = pinned.getBoundingClientRect();
      slots.current = [0, 1, 2].map((i) => { const r = pinned.querySelector(`[data-slot="${i}"]`)!.getBoundingClientRect(); return { x: (r.left + r.width / 2 - b.left) / b.width - 0.5, y: 0.5 - (r.top + r.height / 2 - b.top) / b.height, w: r.width / b.width, h: r.height / b.height }; });
    };
    read();
    const ro = new ResizeObserver(read); ro.observe(pinned); pinned.querySelectorAll("[data-slot]").forEach((s) => ro.observe(s));
    document.fonts?.ready.then(read);
    return () => ro.disconnect();
  }, [layer]);

  // Entrance: the shoe spins in.
  useEffect(() => {
    useShoe.setState({ ready: true });
    const t = gsap.to(g.current, { enter: 1, duration: still ? 0.001 : 1.35, ease: "expo.out" });
    return () => { t.progress(1).kill(); };
  }, [still]);

  // Every change of look gives the shoe a whip-turn, so you feel the change even if you blinked.
  useEffect(() => {
    if (!beat || still || useShoe.getState().stage === 1) return;
    const t = gsap.fromTo(g.current, { kick: -Math.PI * 2 }, { kick: 0, duration: 1.15, ease: "power3.out" });
    return () => { t.progress(1).kill(); };
  }, [beat, still]);

  // Sole swap: lift, slide the old sole away, bring the new one in, press down.
  useEffect(() => {
    const s = swap.current;
    if (s.to === sole) return;
    s.from = s.to; s.to = sole; s.t = 0;
    const k = still ? 0.001 : 0.85, tl = gsap.timeline();
    tl.to(g.current, { lift: 1, duration: 0.25 * k, ease: "power2.out" })
      .to(s, { t: 1, duration: 0.7 * k, ease: "power2.inOut" }, 0.08 * k)
      .to(g.current, { lift: 0, duration: 0.3 * k, ease: "back.out(2.2)" }, 0.72 * k);
    return () => { tl.progress(1).kill(); };
  }, [sole, still]);

  // Colour wave: starts at the button and grows until it covers the shoe.
  useEffect(() => {
    let changed = false;
    for (const m of Object.values(rig.mats)) {
      const u = m.userData; if (!u.part) continue;
      const next = new THREE.Color(MODE_TINTS[mode][u.part as "knit"]); if (next.equals(u.to)) continue;
      u.from.copy(u.to); u.to.copy(next); changed = true;
    }
    if (!changed) return;
    wave.uOrigin.value.copy(rig.home); wave.uRadius.value = 0;
    const tl = gsap.timeline();
    tl.fromTo(g.current, { press: 1 }, { press: 0, duration: 0.45, ease: "back.out(3)" }).to(wave.uRadius, { value: 2.9, duration: still ? 0.001 : 0.95, ease: "power1.inOut" }, 0);
    return () => { tl.progress(1).kill(); };
  }, [mode, rig, still]);

  // Drag to rotate (mouse, touch and pen), pinch to zoom.
  useEffect(() => {
    const el = layer.current!.parentElement!, pts = new Map<number, { x: number; y: number }>(); let gap = 0;
    const down = (e: PointerEvent) => { if ((e.target as HTMLElement).closest("button,a")) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); el.dataset.dragging = "true"; useShoe.getState().touch(); };
    const move = (e: PointerEvent) => {
      const last = pts.get(e.pointerId); if (!last) return;
      const dx = e.clientX - last.x, dy = e.clientY - last.y; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (gap) useShoe.getState().zoomBy((d - gap) / 200); gap = d; return; }
      const q = g.current; q.yaw += dx * 0.009; q.vy = dx * 0.009; q.idle = 0; useShoe.getState().touch();
      if (e.pointerType === "mouse") q.pitch = THREE.MathUtils.clamp(q.pitch + dy * 0.006, -1.9, 1.2);
    };
    const up = (e: PointerEvent) => { pts.delete(e.pointerId); gap = 0; if (!pts.size) delete el.dataset.dragging; };
    el.addEventListener("pointerdown", down); window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    return () => { el.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
  }, [layer]);

  useEffect(() => {
    let prev = useShoe.getState().turn;
    return useShoe.subscribe((s) => { if (s.turn === prev) return; const by = s.turn - prev; prev = s.turn; g.current.idle = 0; gsap.to(g.current, { yaw: `+=${by}`, duration: still ? 0.001 : 0.6, ease: "power2.out" }); });
  }, [still]);

  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05), time = still ? 0 : state.clock.elapsedTime, q = g.current, st = useShoe.getState();
    const box = track.current!.getBoundingClientRect(), pinH = layer.current!.clientHeight || 1;
    const target = THREE.MathUtils.clamp(-box.top / pinH, 0, TRACK);
    q.p = still || Math.abs(target - q.p) > 2.5 ? target : THREE.MathUtils.damp(q.p, target, 9, dt);
    const p = q.p, e = apartAt(p), a = parts(e), S = slots.current; if (S.length < 3) return;

    // Tell the page which scene it is, and move the highlighted part along with the teardown
    const stage = target < 0.85 ? 0 : target < 4.28 ? 1 : 2;
    if (stage !== st.stage) { useShoe.setState({ stage, zoom: 1 }); gsap.to(q, { yaw: Math.round(q.yaw / (Math.PI * 2)) * Math.PI * 2, pitch: 0, vy: 0, duration: 0.8, ease: "power2.out", overwrite: "auto" }); }
    if (e > 0.5 !== st.apart) useShoe.setState({ apart: e > 0.5 });
    if (stage === 1 && performance.now() - st.touched > 6000) { const now: PartId = p < 1.75 ? "sole" : p < 2.1 ? "connector" : p < 2.4 ? "upper" : p < 2.75 ? "button" : "sole"; if (now !== st.part) useShoe.setState({ part: now }); }

    // Blend between the boxes the page has set aside
    const t1 = ramp(0.55, 1.15, p), t2 = ramp(4.1, 4.65, p), mix = (k: "x" | "y" | "w" | "h") => (S[0][k] * (1 - t1) + S[1][k] * t1) * (1 - t2) + S[2][k] * t2;
    const ang = (k: "yaw" | "pitch" | "roll") => (ANGLE[0][k] * (1 - t1) + ANGLE[1][k] * t1) * (1 - t2) + ANGLE[2][k] * t2;
    q.zoom = THREE.MathUtils.damp(q.zoom, st.zoom, 6, dt);
    const tall = THREE.MathUtils.lerp(1.5, 3.3, e), fit = Math.min((mix("w") * viewport.width) / 3.05, (mix("h") * viewport.height) / tall) * q.zoom * (0.55 + 0.45 * q.enter);
    place.current.position.set(mix("x") * viewport.width, mix("y") * viewport.height + Math.sin(time * 0.9) * 0.03, 0);
    place.current.scale.setScalar(fit);

    if (!layer.current!.parentElement!.dataset.dragging) { q.yaw += q.vy; q.vy *= Math.exp(-5 * dt); }
    q.idle += dt; if (!still && stage === 1 && e > 0.9 && q.idle > 3) q.yaw += Math.sin(time * 0.5) * dt * 0.16;
    turn.current.rotation.set(ang("pitch") + q.pitch, ang("yaw") + q.yaw + q.kick - (1 - q.enter) * 5.2 + Math.sin(time * 0.5) * 0.07, ang("roll"));

    const lift = q.lift * 0.24 * (1 - e);
    rig.upper.position.y = a.upper * TRAVEL.upper + lift;
    rig.frame.position.y = a.frame * TRAVEL.frame + lift; rig.frame.visible = e > 0.02 || q.lift > 0.02;
    const open = Math.max(a.locks, q.lift); for (const l of rig.locks) l.o.position.copy(l.home).addScaledVector(l.dir, -0.045 * open);
    rig.button.position.copy(rig.home).addScaledVector(rig.out, a.button * TRAVEL.button);
    rig.cap.scale.setScalar((rig.cap.userData.s ??= rig.cap.scale.x) * (1 - 0.08 * Math.abs(q.press)));
    for (const o of rig.treads) o.o.position.y = o.y + a.tread * TRAVEL.tread;

    const s = swap.current, sy = a.sole * TRAVEL.sole - lift * 0.4;
    for (const id of SOLES) {
      const o = rig.soles[id], out = id === s.from && s.t < 0.5, into = id === s.to && s.t >= 0.5, away = out ? s.t * 2 : into ? (1 - s.t) * 2 : 0;
      o.visible = out || into; o.position.set((out ? -1 : 1) * away * 1.4, sy - away * 0.3, 0); o.rotation.z = (out ? 1 : -1) * away * 0.45; o.scale.setScalar(Math.max(0.001, 1 - away * away));
    }
    pinU.current.position.y = rig.upper.position.y; pinB.current.position.copy(rig.button.position).setY(rig.button.position.y + rig.upper.position.y); pinF.current.position.y = rig.frame.position.y; pinS.current.position.y = sy;
    centre.current.position.y = -0.5 - e * 0.05;

    // Labels: visible while the parts are apart. They flip to the left side near the right edge.
    const show = stage === 1 && e > 0.72;
    for (const [id, ref] of Object.entries(hot)) { const el = ref.current; if (!el) continue; el.dataset.show = String(show); el.tabIndex = show ? 0 : -1;
      const grp = { upper: pinU, button: pinB, connector: pinF, sole: pinS }[id as PartId].current; v.set(...PIN[id as PartId]).applyMatrix4(grp.matrixWorld).project(state.camera);
      const px = (v.x * 0.5 + 0.5) * size.width, room = size.width - px; el.dataset.flip = String(room < el.offsetWidth + 30); }
  });

  const tap = (ev: ThreeEvent<MouseEvent>) => {
    if (ev.delta > 5) return;
    for (let o: THREE.Object3D | null = ev.object; o; o = o.parent) if (o === rig.button) { ev.stopPropagation(); useShoe.getState().another(); return; }
  };

  return (
    <group ref={place}><group ref={turn}><group ref={centre}>
      <primitive object={rig.root} onClick={tap} />
      <group ref={pinU}><Hotspot id="upper" layer={layer} pin={hot.upper} /></group>
      <group ref={pinB}><Hotspot id="button" layer={layer} pin={hot.button} /></group>
      <group ref={pinF}><Hotspot id="connector" layer={layer} pin={hot.connector} /></group>
      <group ref={pinS}><Hotspot id="sole" layer={layer} pin={hot.sole} /></group>
    </group></group></group>
  );
}

export default function ShoeCanvas({ track, layer }: { track: Layer; layer: Layer }) {
  // Stop drawing when the shoe is off screen: saves battery on phones.
  const [seen, setSeen] = useState(true);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); if (track.current) io.observe(track.current); return () => io.disconnect(); }, [track]);
  return (
    <Canvas frameloop={seen ? "always" : "never"} dpr={[1, 2]} camera={{ position: [0, 0, 12], fov: 24 }} shadows="percentage" gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.12 }}
      eventSource={layer.current!.parentElement!} eventPrefix="client" aria-hidden>
      <AdaptiveDpr />
      <Lighting />
      <Suspense fallback={null}><Shoe track={track} layer={layer} /></Suspense>
    </Canvas>
  );
}
