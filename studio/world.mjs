import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoContains, geoCentroid, geoArea, geoNaturalEarth1 } from 'd3-geo';
import iso from 'i18n-iso-countries';
const land = feature(...(t => [t, t.objects.land])(JSON.parse(readFileSync('node_modules/world-atlas/land-110m.json'))));
const c50 = JSON.parse(readFileSync('node_modules/world-atlas/countries-50m.json')), cs = feature(c50, c50.objects.countries).features;
const W = 1000, H = 470, pr = geoNaturalEarth1().rotate([-11, 0]).scale(186).translate([500, 262]);
// dots on an even grid of the drawn map, not of the globe, so rows are straight
let d = '', n = 0; const S = 7.6;
for (let r = 0, y = 6; y < H; y += S * .866, r++) for (let x = (r % 2) * S / 2; x < W; x += S) { const ll = pr.invert([x, y]); if (!ll || Math.abs(ll[1]) > 84 || ll[1] < -56) continue; const q = pr(ll); if (!q || Math.hypot(q[0] - x, q[1] - y) > .5) continue; if (geoContains(land, ll)) { d += `M${x.toFixed(1)} ${y.toFixed(1)}h0`; n++; } }
const names = new Intl.DisplayNames(['en-GB'], { type: 'region' }), out = [];
for (const f of cs) { const a2 = f.id && iso.numericToAlpha2(f.id); if (!a2) continue; let g = f;
  if (f.geometry.type === 'MultiPolygon') { const big = f.geometry.coordinates.map(c => ({ type: 'Polygon', coordinates: c })).sort((a, b) => geoArea(b) - geoArea(a))[0]; g = big; }
  const p = pr(geoCentroid(g)); if (['AQ','IO','TF','HM','GS'].includes(a2)) continue; out.push([a2, names.of(a2), Math.round(p[0]), Math.round(p[1])]); }
out.sort((a, b) => a[1].localeCompare(b[1], 'en')); const home = pr([80.2, 13.05]).map(Math.round);
writeFileSync('/home/claude/v2/site/lib/world.ts', `/** Made by studio/world.mjs from Natural Earth map data (public domain). Dots for the map, and [code, name, x, y] for each place. */
export const MAP = { w: ${W}, h: ${H}, home: [${home}] as const };
export const LAND = "${d}";
export const PLACES: [string, string, number, number][] = ${JSON.stringify(out)};
`); console.log(n, out.length, d.length, home, out.filter(o => /India|United States|Japan|France|United King|Emirates|Singapore/.test(o[1])));
