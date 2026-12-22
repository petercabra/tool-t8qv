// Geometria kazetových písmen: obrys v mm → uzavretá trojuholníková sieť. Bez DOM a bez three.js,
// beží vo Workeroch (src.html ju pridá za Manifold do jedného súboru), preto tu nesmú byť importy.

// počet úsekov oblúka, aby tetiva nebola od neho ďalej ako tol
export const arcSteps = (r, sweep, tol) => Math.max(2, Math.ceil(Math.abs(sweep) / (2 * Math.acos(Math.max(0.5, 1 - tol / Math.max(r, tol))))));

const TAPER = 0.25; // výška pásu 45° nábehu v mm; pás je šikmá plocha, nie schod
const TAPER_TOL = 0.01; // vnútorné pásy nábehu nevidno, stačí im hrubší obrys → menšie STL

// z = vzdialenosť od líca. Zlomy profilu: líce, predný lip, začiatok nábehu, zadný lip, zadná strana
export const zones = p => { const back = p.H - p.D, lip = back - p.bT; return { back, lip, taper: lip - p.bW }; };

// o koľko je vnútorná plocha steny odsadená od vonkajšieho obrysu vo vzdialenosti z od líca (nábeh = presná 45° čiara)
export function insetAt(p, z) {
  const { back, taper } = zones(p);
  return Math.max(p.w, z < p.fT ? p.w + p.fW : 0, z > taper && z < back ? p.w + Math.min(p.bW, z - taper) : 0);
}

const r5 = v => Math.round(v * 1e5) / 1e5;

// profil dutiny od líca dozadu: body [z, d]. Rovnaké d = zvislá stena, rovnaké z = vodorovná plocha, inak šikmý nábeh
function profile(p) {
  const { back, lip, taper } = zones(p);
  const zs = [0, p.H, p.fT, back, lip, taper, taper + p.fW]; // taper + fW: kde nábeh prerastie prednú hranu, ak sa prekrývajú
  const near = z => zs.some(q => Math.abs(q - z) < TAPER / 4);
  zs.push(...Array.from({ length: Math.ceil(p.bW / TAPER) }, (_, j) => taper + j * TAPER).filter(z => !near(z)));
  const cuts = zs.filter(z => z >= 0 && z <= p.H).sort((a, b) => a - b).filter((z, i, a) => !i || z - a[i - 1] > 1e-6);
  const out = [];
  for (let i = 1; i < cuts.length; i++) out.push([cuts[i - 1], insetAt(p, cuts[i - 1] + 1e-7)], [cuts[i], insetAt(p, cuts[i] - 1e-7)]);
  return out.map(([z, d]) => [z, r5(d)]);
}

// Skladanie siete priamo z obrysov: každý obrys je v danej výške raz, plochy medzi susednými obrysmi sa trojuholníkujú.
// Sieť je uzavretá už z konštrukcie (žiadne 3D booleany) a 45° nábeh je skutočne šikmý.
export function geometry(wasm) {
const { Manifold, CrossSection } = wasm;

class MeshBuilder {
  pos = []; tri = [];
  ring(polys, z) { // vrcholy obrysu vo výške z → indexy po polygónoch
    return polys.map(poly => poly.map(([x, y]) => this.pos.push(x, y, z) / 3 - 1));
  }
  wall(top, bottom, inward) { // zvislá stena; inward = normála dovnútra obrysu (stena dutiny)
    top.forEach((t, k) => {
      const b = bottom[k], n = t.length;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        inward ? this.tri.push(t[i], b[j], b[i], t[i], t[j], b[j]) : this.tri.push(t[i], b[i], b[j], t[i], b[j], t[j]);
      }
    });
  }
  between(A, ia, B, ib, up) { // plocha medzi obrysom A a menším obrysom B (môžu byť v rôznej výške); up = normála hore
    if (!A.length) return; // dutina sa na tomto mieste už uzavrela
    const idx = [...ia.flat(), ...ib.flatMap(r => r.toReversed())];
    for (const [a, b, c] of wasm.triangulate([...A, ...B.map(p => p.toReversed())], -1)) up ? this.tri.push(idx[a], idx[b], idx[c]) : this.tri.push(idx[a], idx[c], idx[b]);
  }
  done() {
    const vertProperties = new Float32Array(this.pos), triVerts = new Uint32Array(this.tri);
    const man = new Manifold(new wasm.Mesh({ numProp: 3, vertProperties, triVerts })); // kontrola uzavretosti a objem
    const ok = man.status() === 'NoError', vol = Math.abs(man.volume());
    man.delete();
    return { pos: vertProperties, idx: triVerts, ok, vol };
  }
}

function prism(polys, z0, z1) { // plný hranol medzi výškami z0 < z1
  const m = new MeshBuilder(), top = m.ring(polys, z1), bottom = m.ring(polys, z0);
  m.wall(top, bottom);
  m.between(polys, top, [], [], true);
  m.between(polys, bottom, [], [], false);
  return m.done();
}

const area = r => r.reduce((a, [x, y], i) => { const [x2, y2] = r[(i + 1) % r.length]; return a + x * y2 - x2 * y; }, 0) / 2;

// jeden objekt (písmeno) → plné alebo duté teleso; plexi a panel len pre náhľad
// outer, holes = body v mm (double), p = parametre rezu, tol = povolená odchýlka steny v mm. Geometria je okolo stredu písmena (cx, cy), aby float32 v STL nestrácal mikróny
function letter({ outer, holes, p, tol }) {
  const tmp = [], own = o => (tmp.push(o), o); // WASM objekty treba uvoľniť ručne
  try {
    const range = k => outer.reduce(([lo, hi], q) => [Math.min(lo, q[k]), Math.max(hi, q[k])], [Infinity, -Infinity]);
    const [x0, x1] = range(0), [y0, y1] = range(1), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const ring = (pts, isOuter) => { // vonkajší obrys proti smeru hodín, diery v smere
      const r = pts.map(([x, y]) => [x - cx, y - cy]);
      return area(r) > 0 === isOuter ? r : r.reverse();
    };
    const S = own(new CrossSection([ring(outer, true), ...holes.map(h => ring(h, false))], 'Positive'));
    // vnútorný obrys odsadený o d. Round spoj: roh v záreze písmena (napr. stred N) je oblúk s polomerom d,
    // takže stena má všade rovnakú hrúbku; rohy otvoru pri vonkajších rohoch písmena ostanú ostré.
    // Oblúky aj zjednodušenie berú po štvrtine tolerancie, polovicu má samotná krivka → spolu najviac tol.
    // Presne musia sedieť obrysy, na ktorých stoja zvislé steny a z ktorých sa reže plexi; medzikrokom nábehu stačí TAPER_TOL.
    const exact = [p.w, p.w + p.fW, p.w + p.bW, p.w + p.pG].map(r5), cache = new Map();
    const inset = v => {
      const d = r5(v), t = exact.includes(d) ? tol : Math.max(tol, TAPER_TOL);
      if (!cache.has(d)) cache.set(d, own(own(S.offset(-d, 'Round', 2, Math.ceil(arcSteps(d, 2 * Math.PI, t / 4) / 4) * 4)).simplify(t / 4)).toPolygons()
        .filter(r => r.length > 2 && Math.abs(area(r)) > 1e-4)); // zvyšok bez plochy (ťah o vlások širší ako dve steny) nie je dutina
      return cache.get(d);
    };
    const outline = S.toPolygons(), m = new MeshBuilder();
    if (!outline.length) return null; // obrys bez plochy
    const top = m.ring(outline, p.H), bottom = m.ring(outline, 0);
    m.wall(top, bottom);
    let plexi = null, board = null; // náhľad plexi a panelu
    let full = false, plexiOutline = []; // full = ťah príliš úzky na dutinu
    if (p.hollow) {
      const prof = profile(p);
      full = !prof.some(([, d]) => inset(d).length);
      let [z, d] = prof[0], C = inset(d), ic = m.ring(C, p.H - z);
      m.between(outline, top, C, ic, true); // líce
      for (const [z2, d2] of prof.slice(1)) {
        if (z2 === z && d2 === d) continue;
        const C2 = inset(d2), ic2 = m.ring(C2, p.H - z2);
        if (d2 === d) m.wall(ic, ic2, true);
        else if (d2 > d) m.between(C, ic, C2, ic2, true); // dutina sa smerom dozadu zužuje (nábeh)
        else m.between(C2, ic2, C, ic, false);            // dutina sa rozširuje (spodok hrany)
        [z, d, C, ic] = [z2, d2, C2, ic2];
      }
      m.between(outline, bottom, C, ic, false); // zadná strana
      // plexi siaha po stenu mínus vôľa (tento obrys ide aj do DXF na rezanie), panel tesne po stenu
      const slab = (polys, z0, h) => polys.length && h > 0 ? prism(polys, p.H - z0 - h, p.H - z0) : null;
      const sheet = inset(p.w + p.pG);
      plexi = slab(sheet, p.fT, p.pT);
      board = slab(inset(p.w), zones(p).back, p.kT);
      plexiOutline = sheet.map(poly => poly.map(([x, y]) => [x + cx, y + cy]));
    } else {
      m.between(outline, top, [], [], true);
      m.between(outline, bottom, [], [], false);
    }
    const biggest = polys => [...polys].sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))[0];
    const poly = biggest(own(S.simplify(0.05)).toPolygons()) || biggest(outline); // smietka vo výkrese sa zjednodušením stratí; hrubší obrys na rozkladanie a klikanie
    return { ...m.done(), plexi, board, full, plexiOutline, poly, cx, cy };
  } finally {
    tmp.forEach(o => o.delete());
  }
}

return { letter };
}
