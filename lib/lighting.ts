import * as THREE from "three";

/**
 * A photo studio made of glowing panels.
 * WHY: metal and leather only look real when they have something to reflect.
 * The panels stand where the lamps stood in the Blender studio, so the live shoe matches the photos.
 */
export function studioEnvironment(gl: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: "#3a3a41", side: THREE.BackSide })));
  const panel = (color: string, power: number, w: number, h: number, at: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...at); m.lookAt(0, 0, 0); scene.add(m);
  };
  panel("#ffffff", 9, 10, 4.4, [-1.2, 9, 2.4]); // big softbox overhead
  panel("#ffffff", 9, 2.2, 8, [-8, 3.6, 7]); // tall strip, front left
  panel("#fff1e2", 3.2, 4, 5, [8, 2.4, 6]); // warm fill, front right
  panel("#b48cff", 7, 2, 8, [6.5, 4, -7]); // violet edge light
  panel("#f2ffd0", 3, 2, 6, [-7, 2, -6.5]); // soft lime edge light
  panel("#ffffff", 1.4, 9, 7, [0, -8, 1]); // bounce from the floor
  const pmrem = new THREE.PMREMGenerator(gl), map = pmrem.fromScene(scene, 0.015).texture;
  pmrem.dispose();
  return map;
}
export const ENV_INTENSITY = 0.5;
export const KEY_LIGHT = { position: [-2.6, 5.5, 4] as [number, number, number], intensity: 2.1 };
