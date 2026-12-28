// Packs the baked parts into one small GLB with a named node for every part.
import { readFileSync, statSync } from 'node:fs';
import { Document, NodeIO } from '@gltf-transform/core';
import { KHRMeshQuantization, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { MeshoptEncoder } from 'meshoptimizer';
import { quantize, weld, prune, reorder } from '@gltf-transform/functions';
const [, , out] = process.argv, parts = JSON.parse(readFileSync('/tmp/shoe.json')), raw = readFileSync('/tmp/shoe.bin'), ab = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length);
const F = ([o, n]) => new Float32Array(ab.slice(o, o + n * 4)), I = ([o, n]) => new Uint32Array(ab.slice(o, o + n * 4));
const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene('SoleSwap'); doc.createExtension(KHRMeshQuantization).setRequired(true);
const groups = {}, mats = {}, up = doc.createNode('Upper'); scene.addChild(up); groups.Upper = up;
const group = (g) => (groups[g] ??= (() => { const n = doc.createNode(g === 'Button' ? 'ColourButton' : g); (g === 'Button' ? up : scene).addChild(n); return n; })());
for (const p of parts) {
  mats[p.mat] ??= doc.createMaterial(p.mat).setDoubleSided(true);
  const acc = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(buf), ao = F(p.ao), col = new Uint8Array(ao.length * 4);
  ao.forEach((v, i) => { const c = Math.round(255 * Math.min(1, Math.max(0, v))); col.set([c, c, c, 255], i * 4); });
  const pr = doc.createPrimitive().setIndices(acc('SCALAR', I(p.idx))).setAttribute('POSITION', acc('VEC3', F(p.pos))).setAttribute('NORMAL', acc('VEC3', F(p.nor))).setAttribute('COLOR_0', acc('VEC4', col).setNormalized(true)).setMaterial(mats[p.mat]);
  if (p.uv) pr.setAttribute('TEXCOORD_0', acc('VEC2', F(p.uv).map((v) => v / 32 + 0.25)));
  const n = doc.createNode(p.name).setMesh(doc.createMesh(p.name).addPrimitive(pr)); const g = group(p.group);
  if (p.group === 'Button') g.setTranslation(p.loc); else { n.setTranslation(p.loc); if (p.rot) n.setRotation([0, Math.sin(p.rot / 2), 0, Math.cos(p.rot / 2)]); }
  if (p.dir) n.setExtras({ dir: p.dir }); g.addChild(n);
}
await doc.transform(weld(), prune({ keepAttributes: true }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 16 }));
// Meshopt squeezes the numbers so the download is a third of the size. It loses nothing you can see.
await MeshoptEncoder.ready; await doc.transform(reorder({ encoder: MeshoptEncoder, target: 'size' }));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
await new NodeIO().registerExtensions([KHRMeshQuantization, EXTMeshoptCompression]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).write(out, doc); console.log(out, (statSync(out).size / 1024).toFixed(0), 'KB');
