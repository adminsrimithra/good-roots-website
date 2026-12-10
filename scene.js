/* Good Roots by MNK: 3D scenes. Classic packaging builders shared by the hero still life,
   the packing room and the product renders in the collection. Needs three.js r128. */
(() => {
const lift = () => window.grLift && window.grLift();
if (!window.THREE) { lift(); return; }
const T3 = THREE;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const cl = (u, a, b) => sm((u - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const outBack = x => { x = Math.min(Math.max(x, 0), 1); const c = 1.4; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

const logo = new Image(); logo.src = 'logo-sm.webp';
const ready = Promise.all([new Promise(r => { logo.onload = r; logo.onerror = r; }), document.fonts ? document.fonts.ready : Promise.resolve()]);
const labelTexes = [];

/* ---------- textures ---------- */
function tex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  draw(x, w, h);
  const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  t._redraw = () => { x.clearRect(0, 0, w, h); draw(x, w, h); t.needsUpdate = true; };
  return t;
}
const fibres = (x, w, h, n, dark, light) => {
  for (let i = 0; i < n; i++) {
    const px = rnd() * w, py = rnd() * h, l = 3 + rnd() * 14, a = rnd() * Math.PI;
    x.strokeStyle = rnd() < .5 ? `rgba(${dark},${.06 + rnd() * .12})` : `rgba(${light},${.05 + rnd() * .12})`;
    x.lineWidth = .5 + rnd(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
  }
};
const cache = {};
const once = (k, f) => cache[k] || (cache[k] = f());
const kraftTex = () => once('kraft', () => tex(512, 512, (x, w, h) => {
  x.fillStyle = '#a67a4b'; x.fillRect(0, 0, w, h);
  fibres(x, w, h, 5200, '70,45,20', '232,204,156');
  for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(50,30,10,${rnd() * .35})`; x.fillRect(rnd() * w, rnd() * h, 1.6, 1.6); }
}, [1, 1]));
const crimpTex = () => once('crimp', () => tex(512, 64, (x, w, h) => {
  x.fillStyle = '#946a3e'; x.fillRect(0, 0, w, h); fibres(x, w, h, 500, '60,40,18', '220,190,140');
  for (let i = 0; i < w; i += 6) { x.fillStyle = 'rgba(40,24,8,.35)'; x.fillRect(i, 0, 2, h); x.fillStyle = 'rgba(255,230,190,.18)'; x.fillRect(i + 3, 0, 1, h); }
}));
const corkTex = () => once('cork', () => tex(256, 256, (x, w, h) => {
  x.fillStyle = '#c29a68'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 2200; i++) { const r = .6 + rnd() * 2.2; x.fillStyle = rnd() < .6 ? `rgba(90,58,28,${.2 + rnd() * .5})` : `rgba(235,205,160,${.2 + rnd() * .4})`; x.beginPath(); x.arc(rnd() * w, rnd() * h, r, 0, 7); x.fill(); }
}));
const linenTex = () => once('linen', () => tex(512, 512, (x, w, h) => {
  x.fillStyle = '#ebe2cf'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < w; i += 3) { x.fillStyle = `rgba(120,100,70,${.05 + rnd() * .08})`; x.fillRect(i, 0, 1, h); x.fillRect(0, i, w, 1); }
  x.fillStyle = 'rgba(31,77,46,.85)'; x.fillRect(0, h * .82, w, 10); x.fillRect(0, h * .86, w, 4);
}));
const marbleTex = () => once('marble', () => tex(1024, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#12301f'); g.addColorStop(1, '#0b2116'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let v = 0; v < 26; v++) {
    x.strokeStyle = `rgba(214,226,206,${.05 + rnd() * .16})`; x.lineWidth = .5 + rnd() * 1.8; x.beginPath();
    let px = rnd() * w, py = rnd() * h; x.moveTo(px, py);
    for (let s = 0; s < 6; s++) { const nx = px + (rnd() - .3) * 220, ny = py + (rnd() - .5) * 160; x.quadraticCurveTo(px + (rnd() - .5) * 120, py + (rnd() - .5) * 120, nx, ny); px = nx; py = ny; }
    x.stroke();
  }
  x.fillStyle = 'rgba(200,164,90,.10)'; for (let i = 0; i < 400; i++) x.fillRect(rnd() * w, rnd() * h, 1, 1);
}, [2, 1]));
const grainTex = pal => once('g' + pal.join(), () => tex(512, 512, (x, w, h) => {
  x.fillStyle = pal[0]; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) { x.fillStyle = pal[i % pal.length]; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 2.4, 2.2 + rnd() * 1.4, rnd() * 3, 0, 7); x.fill();
    if (i % 3 === 0) { x.fillStyle = 'rgba(255,245,220,.35)'; x.beginPath(); x.arc(rnd() * w, rnd() * h, 1, 0, 7); x.fill(); } }
  for (let i = 0; i < 1400; i++) { x.fillStyle = 'rgba(40,20,0,.25)'; x.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
}, [2, 2]));
const shadowTex = () => once('sh', () => tex(256, 256, (x, w, h) => {
  const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(.55, 'rgba(0,0,0,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
}));
/* ivory paper label with logo, title and a small line; cw = share of the width used by text */
/* deep green label with gold-foil printing; a second canvas marks the foil so it reads as real metal */
const foilFill = (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h * .6); g.addColorStop(0, '#9a7433'); g.addColorStop(.28, '#f4dd9e'); g.addColorStop(.5, '#b68c42'); g.addColorStop(.74, '#efd38f'); g.addColorStop(1, '#a37b37'); return g; };
function foilLabel(w, h, paint) {
  const draw = mk => x => {
    const foil = mk ? '#fff' : foilFill(x, w, h);
    x.fillStyle = mk ? '#000' : '#0f2e1f'; x.fillRect(0, 0, w, h);
    if (!mk) { for (let i = 0; i < h; i += 3) { x.fillStyle = 'rgba(255,255,255,.018)'; x.fillRect(0, i, w, 1); } for (let i = 0; i < w; i += 3) { x.fillStyle = 'rgba(0,0,0,.05)'; x.fillRect(i, 0, 1, h); } }
    paint(x, foil, mk);
  };
  const t = tex(w, h, draw(false)), m = tex(w, h, draw(true)); m.encoding = T3.LinearEncoding; t._mask = m; labelTexes.push(t, m); return t;
}
const emblem = (x, cx, cy, r, foil, mk) => {
  x.fillStyle = mk ? '#000' : '#f4eddc'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  if (!mk && logo.complete && logo.naturalWidth) { x.save(); x.beginPath(); x.arc(cx, cy, r * .97, 0, 7); x.clip(); x.drawImage(logo, cx - r, cy - r, r * 2, r * 2); x.restore(); }
  x.strokeStyle = foil; x.lineWidth = r * .09; x.beginPath(); x.arc(cx, cy, r * 1.06, 0, 7); x.stroke();
  x.lineWidth = r * .025; x.beginPath(); x.arc(cx, cy, r * 1.17, 0, 7); x.stroke();
};
function labelTex(title, sub, w, h, cw = .8) {
  return foilLabel(w, h, (x, foil, mk) => {
    const m = Math.min(w, h) * .05;
    x.strokeStyle = foil; x.lineWidth = m * .16; x.strokeRect(m, m, w - 2 * m, h - 2 * m);
    x.lineWidth = m * .05; x.strokeRect(m * 1.5, m * 1.5, w - 3 * m, h - 3 * m);
    x.fillStyle = foil; [[m, m], [w - m, m], [m, h - m], [w - m, h - m]].forEach(([a, b]) => { x.save(); x.translate(a, b); x.rotate(Math.PI / 4); x.fillRect(-m * .32, -m * .32, m * .64, m * .64); x.restore(); });
    const L = h * .32, top = m * 2.6;
    emblem(x, w / 2, top + L / 2, L / 2, foil, mk);
    x.textAlign = 'center'; x.fillStyle = foil;
    let fs = h * .14; const maxW = w * cw;
    const font = s => `600 ${s}px "Cormorant Garamond", Georgia, serif`;
    x.font = font(fs); while (x.measureText(title).width > maxW && fs > 10) { fs -= 1; x.font = font(fs); }
    const ty = top + L + fs * 1.25; x.fillText(title, w / 2, ty);
    const ry = ty + fs * .38, rw = maxW * .2;
    x.fillRect(w / 2 - rw, ry, rw * .8, Math.max(1.5, h * .004)); x.fillRect(w / 2 + rw * .2, ry, rw * .8, Math.max(1.5, h * .004));
    x.save(); x.translate(w / 2, ry + 1); x.rotate(Math.PI / 4); x.fillRect(-h * .007, -h * .007, h * .014, h * .014); x.restore();
    x.font = `400 ${h * .056}px Jost, sans-serif`; x.fillText(sub, w / 2, ry + h * .085);
  });
}
const tagTex = () => once('tag', () => foilLabel(200, 280, (x, foil, mk) => {
  x.strokeStyle = foil; x.lineWidth = 4; x.strokeRect(10, 10, 180, 260);
  x.fillStyle = mk ? '#000' : '#0a2016'; x.beginPath(); x.arc(100, 30, 9, 0, 7); x.fill(); x.strokeStyle = foil; x.lineWidth = 3; x.stroke();
  emblem(x, 100, 128, 52, foil, mk);
  x.fillStyle = foil; x.textAlign = 'center'; x.font = 'italic 500 30px "Cormorant Garamond", Georgia, serif'; x.fillText('Good Roots', 100, 236);
}));
const sealTex = () => once('seal', () => tex(256, 256, (x, w, h) => {
  const g = x.createRadialGradient(w * .4, h * .35, 10, w / 2, h / 2, w / 2); g.addColorStop(0, '#2f6b40'); g.addColorStop(1, '#123321'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#d4b06a'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, h / 2, w * .36, 0, 7); x.stroke();
  x.fillStyle = '#d4b06a'; x.beginPath(); x.moveTo(w / 2, h * .72); x.lineTo(w / 2, h * .34);
  x.ellipse(w * .42, h * .42, 16, 30, -.6, 0, 7); x.ellipse(w * .58, h * .42, 16, 30, .6, 0, 7); x.fill();
  x.fillRect(w / 2 - 3, h * .38, 6, h * .36); x.fillRect(w * .36, h * .68, w * .28, 6);
}));

/* ---------- materials ---------- */
const M = {
  gold: () => new T3.MeshStandardMaterial({ color: 0xd2ab5c, metalness: 1, roughness: .22 }),
  glass: () => new T3.MeshPhysicalMaterial({ color: 0xf2f7f0, metalness: 0, roughness: .03, transparent: true, opacity: .17, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.7, side: T3.DoubleSide, depthWrite: false }),
  wax: () => new T3.MeshStandardMaterial({ color: 0xc9a04f, metalness: 1, roughness: .3 }),
  twine: () => new T3.MeshStandardMaterial({ color: 0xd8b56a, metalness: 1, roughness: .22 }),
  paper: t => new T3.MeshStandardMaterial({ map: t, metalnessMap: t._mask || null, metalness: t._mask ? 1 : 0, roughness: .38, envMapIntensity: 1.1, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })
};
const fixed = new WeakSet();
function fixColors(root) {
  root.traverse(o => [].concat(o.material || []).forEach(m => {
    if (!m || fixed.has(m)) return; fixed.add(m);
    if (m.color && !m.map) m.color.convertSRGBToLinear();
    if (m.emissive) m.emissive.convertSRGBToLinear();
  }));
}
function envFor(R) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#fff6dc'); g.addColorStop(.38, '#b9a06a'); g.addColorStop(.58, '#1f4430'); g.addColorStop(1, '#07140d');
  x.fillStyle = g; x.fillRect(0, 0, 512, 256); x.fillStyle = '#fffaf0'; x.fillRect(70, 34, 120, 44); x.fillRect(330, 44, 150, 26); x.fillRect(250, 60, 20, 60);
  const t = new T3.CanvasTexture(c); t.mapping = T3.EquirectangularReflectionMapping;
  const pm = new T3.PMREMGenerator(R); const e = pm.fromEquirectangular(t).texture; pm.dispose(); return e;
}
function lights(S) {
  S.add(new T3.AmbientLight(0xfff3d6, .35));
  const k = new T3.DirectionalLight(0xfff0cc, 1.5); k.position.set(3, 6, 5); S.add(k);
  const f = new T3.DirectionalLight(0xdfe9d0, .45); f.position.set(-5, 2, 3); S.add(f);
  const r = new T3.PointLight(0xe7cd8f, 1.1, 14); r.position.set(-2.5, 3, -3); S.add(r);
}
const contact = (r, sx = 1, sz = .7) => { const m = new T3.Mesh(new T3.PlaneGeometry(r * 2, r * 2), new T3.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); m.position.y = .004; m.renderOrder = -1; return m; };

/* ---------- packaging ---------- */
/* stand-up kraft pouch with crimped heat seal, paper label and wax seal */
function pouch(o = {}) {
  const W = 1.3, H = 1.9, D = .64, g = new T3.Group();
  const kt = kraftTex();
  const mat = new T3.MeshPhysicalMaterial({ color: 0x113323, bumpMap: kt, bumpScale: .003, roughness: .6, sheen: 0, clearcoat: .25, clearcoatRoughness: .6, envMapIntensity: .5, side: T3.DoubleSide });
  const geo = new T3.BoxGeometry(W, H, D, 14, 32, 8); geo.translate(0, H / 2, 0);
  const p0 = geo.attributes.position.array.slice();
  const body = new T3.Mesh(geo, o.open ? [mat, mat, new T3.MeshBasicMaterial({ visible: false }), mat, mat, mat] : mat); g.add(body);
  const prof = (t, k) => t < .3 ? 1 : lerp(1, lerp(.82, .03, k), sm((t - .3) / .7));
  const bulge = (x, t) => x * (1 + .04 * Math.sin(Math.PI * Math.min(t * 1.15, 1))) * (t < .05 ? lerp(.93, 1, t / .05) : 1);
  let lastK = -1;
  const setClose = k => {
    if (Math.abs(k - lastK) < 1e-4) return; lastK = k;
    const a = geo.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) {
      const x0 = p0[i], y = p0[i + 1], z0 = p0[i + 2], t = y / H, f = prof(t, k);
      a[i] = bulge(x0, t); a[i + 1] = y; a[i + 2] = z0 * f + Math.sin(x0 * 7 + y * 5) * .006 * f;
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  };
  const crimp = new T3.Mesh(new T3.BoxGeometry(W * 1.08, .17, .045), new T3.MeshStandardMaterial({ color: 0xd2ab5c, metalness: 1, roughness: .28, bumpMap: crimpTex(), bumpScale: .015 }));
  crimp.position.y = H - .07; g.add(crimp);
  const lg = new T3.PlaneGeometry(.94, .98, 12, 12), yc = .84, la = lg.attributes.position;
  for (let i = 0; i < la.count; i++) { const x = la.getX(i), y = la.getY(i) + yc, t = y / H; la.setXYZ(i, bulge(x, t), y, D / 2 * prof(t, 1) + Math.sin(x * 7 + y * 5) * .006 + .006); }
  lg.computeVertexNormals();
  const lm = M.paper(labelTex(o.title || 'Good Roots', o.sub || '', 512, 534)); const label = new T3.Mesh(lg, lm); g.add(label);
  const sg = new T3.CylinderGeometry(.13, .13, .035, 40, 1); const sa = sg.attributes.position;
  for (let i = 0; i < sa.count; i++) { const x = sa.getX(i), z = sa.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z); if (r > .01) { const k = 1 + .07 * Math.sin(a * 7) + .04 * Math.sin(a * 13 + 1); sa.setX(i, x * k); sa.setZ(i, z * k); } }
  sg.computeVertexNormals();
  const wm = M.wax(); const seal = new T3.Mesh(sg, [wm, new T3.MeshStandardMaterial({ color: 0xd8b56a, metalness: 1, roughness: .26, bumpMap: sealTex(), bumpScale: .03 }), wm]);
  seal.rotation.x = Math.PI / 2; seal.position.set(0, yc + .5, D / 2 * prof((yc + .5) / H, 1) + .02); g.add(seal);
  g.add(contact(.95, 1, .55));
  setClose(o.open ? 0 : 1);
  return { g, setClose, crimp, label, seal, W, H, D, mats: [lm, wm] };
}
/* tall glass bottle: oil, cork, wax-dipped neck, twine and a kraft tag */
const BOT = [[0, 0], [.43, 0], [.49, .03], [.51, .1], [.51, 1.32], [.49, 1.46], [.4, 1.62], [.24, 1.8], [.165, 1.92], [.155, 2], [.155, 2.38], [.18, 2.41], [.18, 2.46], [.155, 2.48]];
function bottle(o = {}) {
  const g = new T3.Group();
  const prof = BOT.map(p => new T3.Vector2(p[0], p[1]));
  const glass = new T3.Mesh(new T3.LatheGeometry(prof, 72), M.glass()); glass.renderOrder = 3; g.add(glass);
  const base = new T3.Mesh(new T3.CylinderGeometry(.47, .45, .07, 48), new T3.MeshPhysicalMaterial({ color: 0xcfe0cc, transparent: true, opacity: .35, roughness: .05, clearcoat: 1 })); base.position.y = .04; g.add(base);
  const ip = o.plane ? BOT.slice(0, 11).map(p => new T3.Vector2(Math.max(p[0] - .03, 0), p[1] + .03))
    : BOT.slice(0, 6).map(p => new T3.Vector2(Math.max(p[0] - .03, 0), p[1] + .03)).concat([new T3.Vector2(.45, 1.52), new T3.Vector2(0, 1.52)]);
  const oc = new T3.Color(o.oil || '#d4920e');
  const om = new T3.MeshStandardMaterial({ color: oc, emissive: oc.clone().multiplyScalar(.28), roughness: .1, envMapIntensity: .6, transparent: true, opacity: .9, side: T3.DoubleSide, clippingPlanes: o.plane ? [o.plane] : null });
  const oil = new T3.Mesh(new T3.LatheGeometry(ip, 72), om); oil.renderOrder = 1; g.add(oil);
  const cork = new T3.Mesh(new T3.CylinderGeometry(.14, .127, .34, 32), new T3.MeshStandardMaterial({ map: corkTex(), roughness: 1, envMapIntensity: .2 }));
  cork.position.y = 2.5; g.add(cork);
  const wax = new T3.Group(); wax.position.y = 2.74; g.add(wax);
  const wg = new T3.CylinderGeometry(.2, .205, .46, 64, 8, true); const wa = wg.attributes.position;
  for (let i = 0; i < wa.count; i++) { const x = wa.getX(i), y = wa.getY(i), z = wa.getZ(i), a = Math.atan2(z, x);
    const d = 0;
    wa.setY(i, y - d); const k = 1 + d * .25; wa.setX(i, x * k); wa.setZ(i, z * k); }
  wg.computeVertexNormals(); const wm = M.wax();
  const wx = new T3.Mesh(wg, wm); wx.position.y = -.23; wax.add(wx);
  const wt = new T3.Mesh(new T3.SphereGeometry(.2, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2), wm); wt.scale.y = .25; wax.add(wt);
  const twine = new T3.Group(); const tm = M.twine();
  for (let i = 0; i < 4; i++) { const t = new T3.Mesh(new T3.TorusGeometry(.163, .011, 8, 48), tm); t.rotation.x = Math.PI / 2 + (i - 1.5) * .06; t.position.y = 1.97 + i * .028; twine.add(t); }
  const str = new T3.Mesh(new T3.CylinderGeometry(.007, .007, .42, 6), tm); str.position.set(.21, 1.8, .14); str.rotation.z = .42; twine.add(str);
  const tag = new T3.Mesh(new T3.PlaneGeometry(.26, .36), Object.assign(M.paper(tagTex()), { side: T3.DoubleSide }));
  tag.position.set(.3, 1.48, .24); tag.rotation.set(-.05, .45, .12); twine.add(tag); g.add(twine);
  const lm = M.paper(labelTex(o.title || 'Good Roots', o.sub || '', 1024, 430, .36));
  const label = new T3.Mesh(new T3.CylinderGeometry(.516, .516, .86, 72, 1, true, -.6 * Math.PI, 1.2 * Math.PI), lm); label.position.y = .7; label.renderOrder = 4; g.add(label);
  g.add(contact(.75));
  return { g, oil, om, cork, wax, twine, tag, label, mats: [lm, wm, tag.material] };
}
/* glass jar: contents, ridged gold lid, optional linen cover tied with twine */
function jar(o = {}) {
  const g = new T3.Group();
  const P = [[0, 0], [.5, 0], [.56, .04], [.59, .14], [.59, 1.18], [.56, 1.28], [.51, 1.33], [.51, 1.46]].map(p => new T3.Vector2(p[0], p[1]));
  const gl = new T3.Mesh(new T3.LatheGeometry(P, 72), M.glass()); gl.renderOrder = 3; g.add(gl);
  if (o.liq) {
    const c = new T3.Color(o.liq);
    const lq = new T3.Mesh(new T3.CylinderGeometry(.555, .555, 1.12, 64), new T3.MeshStandardMaterial({ color: c, emissive: c.clone().multiplyScalar(.3), roughness: .08, transparent: true, opacity: .93, envMapIntensity: .7 }));
    lq.position.y = .62; g.add(lq);
  } else {
    const gt = grainTex(o.pal || ['#e6c77f', '#b88f45', '#d9b66a']);
    const gm = new T3.MeshStandardMaterial({ map: gt, bumpMap: gt, bumpScale: .02, roughness: .85, envMapIntensity: .25 });
    const c = new T3.Mesh(new T3.CylinderGeometry(.555, .555, 1.08, 64), gm); c.position.y = .6; g.add(c);
    const md = new T3.Mesh(new T3.SphereGeometry(.555, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2), gm); md.scale.y = .16; md.position.y = 1.14; g.add(md);
  }
  const lg = new T3.CylinderGeometry(.535, .535, .18, 240, 1); const la = lg.attributes.position;
  for (let i = 0; i < la.count; i++) { const x = la.getX(i), z = la.getZ(i), r = Math.hypot(x, z); if (r > .5) { const a = Math.atan2(z, x), k = 1 + .012 * Math.sign(Math.sin(a * 60)); la.setX(i, x * k); la.setZ(i, z * k); } }
  lg.computeVertexNormals(); const lid = new T3.Mesh(lg, M.gold()); lid.position.y = 1.52; g.add(lid);
  const band = new T3.Mesh(new T3.TorusGeometry(.515, .022, 12, 96), M.gold()); band.rotation.x = Math.PI / 2; band.position.y = 1.36; g.add(band);
  const knob = new T3.Mesh(new T3.CylinderGeometry(.2, .2, .03, 64), new T3.MeshStandardMaterial({ color: 0xd8b56a, metalness: 1, roughness: .25, bumpMap: sealTex(), bumpScale: .03 })); knob.position.y = 1.625; g.add(knob);
  if (o.linen) {
    const lt = linenTex(); const lm = new T3.MeshStandardMaterial({ map: lt, bumpMap: lt, bumpScale: .01, roughness: .95, envMapIntensity: .2, side: T3.DoubleSide });
    const cg = new T3.CylinderGeometry(.565, .78, .46, 128, 6, true); const ca = cg.attributes.position;
    for (let i = 0; i < ca.count; i++) { const x = ca.getX(i), y = ca.getY(i), z = ca.getZ(i), a = Math.atan2(z, x), b = sm((.23 - y) / .46);
      const k = 1 + b * (.07 * Math.sin(a * 9) + .03 * Math.sin(a * 17 + 2)); ca.setX(i, x * k); ca.setZ(i, z * k); ca.setY(i, y - b * (.05 + .05 * Math.sin(a * 9 + 1))); }
    cg.computeVertexNormals();
    const cover = new T3.Mesh(cg, lm); cover.position.y = 1.4; g.add(cover);
    const top = new T3.Mesh(new T3.CircleGeometry(.565, 64), lm); top.rotation.x = -Math.PI / 2; top.position.y = 1.632; g.add(top);
    const tm = M.twine(); for (let i = 0; i < 3; i++) { const t = new T3.Mesh(new T3.TorusGeometry(.585, .012, 8, 72), tm); t.rotation.x = Math.PI / 2; t.position.y = 1.47 + i * .026; g.add(t); }
    const bow = new T3.Mesh(new T3.TorusGeometry(.06, .011, 8, 24), tm); bow.position.set(0, 1.5, .6); g.add(bow);
  }
  const lm = M.paper(labelTex(o.title || 'Good Roots', o.sub || '', 1024, 520, .44));
  const label = new T3.Mesh(new T3.CylinderGeometry(.596, .596, .62, 72, 1, true, -.5 * Math.PI, Math.PI), lm); label.position.y = .64; label.renderOrder = 4; g.add(label);
  g.add(contact(.8));
  return { g };
}
const build = p => p.pk === 'pouch' ? pouch({ title: p.t, sub: p.s }).g
  : p.pk === 'bottle' ? bottle({ title: p.t, sub: p.s, oil: p.oil }).g
  : jar({ title: p.t, sub: p.s, pal: p.pal, liq: p.liq, linen: false }).g;
const redrawLabels = () => labelTexes.forEach(t => t._redraw());
ready.then(redrawLabels);

function renderer(cv, opts = {}) {
  let R; try { R = new T3.WebGLRenderer(Object.assign({ canvas: cv, antialias: true, alpha: true }, opts)); } catch (e) { return null; }
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.ACESFilmicToneMapping; R.toneMappingExposure = .95; R.localClippingEnabled = true;
  return R;
}

/* ================= hero: still life on a marble pedestal ================= */
(() => {
  const cv = document.getElementById('gl'); const R = renderer(cv); if (!R) { lift(); return; }
  const S = new T3.Scene(); S.fog = new T3.Fog(0x0f2a1c, 11, 24); S.environment = envFor(R); lights(S);
  const C = new T3.PerspectiveCamera(36, 1, .1, 60); C.position.set(0, 1.3, 9);
  const spot = new T3.SpotLight(0xfff1d0, 1.4, 30, .5, .6, 1); spot.position.set(1, 9, 5); S.add(spot); S.add(spot.target);
  const glint = new T3.PointLight(0xfff6e0, .9, 6); S.add(glint);
  const U = new T3.Group(); S.add(U); spot.target = U;
  const marble = marbleTex();
  const pm = new T3.MeshStandardMaterial({ map: marble, roughness: .22, metalness: .05, envMapIntensity: .7 });
  const ped = new T3.Mesh(new T3.CylinderGeometry(2.15, 2.2, .34, 128), pm); ped.position.y = -.17; U.add(ped);
  const ped2 = new T3.Mesh(new T3.CylinderGeometry(2.38, 2.42, .16, 128), new T3.MeshStandardMaterial({ color: 0x0c2117, roughness: .3, envMapIntensity: .5 })); ped2.position.y = -.42; U.add(ped2);
  const gold = M.gold();
  const rim = new T3.Mesh(new T3.TorusGeometry(2.15, .025, 12, 160), gold); rim.rotation.x = Math.PI / 2; U.add(rim);
  const rim2 = new T3.Mesh(new T3.TorusGeometry(2.39, .02, 12, 160), gold); rim2.rotation.x = Math.PI / 2; rim2.position.y = -.34; U.add(rim2);
  const items = [
    { o: bottle({ title: 'Groundnut Oil', sub: 'Wood-pressed · 1 L' }), p: [.05, 0, -.45], ry: -.25, s: 1.05, d: .45 },
    { o: pouch({ title: 'Heritage Millets', sub: 'Unpolished · 500 g' }), p: [-1.18, 0, .25], ry: .42, s: .92, d: .15 },
    { o: jar({ title: 'Forest Honey', sub: 'Raw · 500 g', liq: '#c27612', linen: false }), p: [1.2, 0, .45], ry: -.5, s: .78, d: .75 }
  ];
  items.forEach(it => { it.o.g.position.set(...it.p); it.o.g.rotation.y = it.ry; it.o.g.scale.setScalar(it.s); U.add(it.o.g); });
  /* loose grains on the pedestal */
  const LN = 46, lgeo = new T3.SphereGeometry(.03, 8, 6); lgeo.scale(1, .7, 1.7);
  const loose = new T3.InstancedMesh(lgeo, new T3.MeshStandardMaterial({ color: 0xd2a85a, roughness: .55, envMapIntensity: .3 }), LN); U.add(loose);
  { const o = new T3.Object3D(); for (let i = 0; i < LN; i++) { const a = -.4 + rnd() * 1.4, r = .9 + rnd() * .9; o.position.set(Math.cos(a) * r * .9 - .3, .02, Math.sin(a) * r * .55 + .9); o.rotation.set(0, rnd() * 6, 0); o.updateMatrix(); loose.setMatrixAt(i, o.matrix); } }
  /* drifting leaves, grains and gold dust */
  const ls = new T3.Shape(); ls.moveTo(0, -.5); ls.bezierCurveTo(.32, -.25, .3, .25, 0, .55); ls.bezierCurveTo(-.3, .25, -.32, -.25, 0, -.5);
  const lfg = new T3.ShapeGeometry(ls, 12); { const p = lfg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -Math.abs(x) * .5 + y * y * .12); } lfg.computeVertexNormals(); }
  const leafCols = [0x6f9a3c, 0x8bb34a, 0x2f6b34, 0x4f8a32, 0xa9c35a], leaves = [];
  for (let i = 0; i < 22; i++) {
    const L = new T3.Mesh(lfg, new T3.MeshStandardMaterial({ color: leafCols[i % 5], roughness: .6, envMapIntensity: .3, side: T3.DoubleSide }));
    L.scale.setScalar(.3 + rnd() * .45);
    L.userData = { r: 3 + rnd() * 4.5, a: rnd() * 6.3, y: (rnd() - .5) * 14, z: (rnd() - .5) * 4 - 2, sp: .04 + rnd() * .07, rx: rnd() * 6, ry: rnd() * 6, vr: .2 + rnd() * .5, fall: .05 + rnd() * .12 };
    S.add(L); leaves.push(L);
  }
  const GN = 140, gg = new T3.SphereGeometry(.05, 10, 8); gg.scale(1, 1.9, 1);
  const grains = new T3.InstancedMesh(gg, new T3.MeshStandardMaterial({ color: 0xb5863c, roughness: .6, envMapIntensity: .3 }), GN); S.add(grains);
  const gd = []; for (let i = 0; i < GN; i++) gd.push({ x: (rnd() - .5) * 18, y: (rnd() - .5) * 26, z: -3 - rnd() * 5, r: rnd() * 6, v: .1 + rnd() * .25, w: rnd() * 6 });
  const DN = 600, dp = new Float32Array(DN * 3); for (let i = 0; i < DN; i++) { dp[i * 3] = (rnd() - .5) * 20; dp[i * 3 + 1] = (rnd() - .5) * 30; dp[i * 3 + 2] = (rnd() - .5) * 10 - 2; }
  const dgeo = new T3.BufferGeometry(); dgeo.setAttribute('position', new T3.BufferAttribute(dp, 3));
  const dust = new T3.Points(dgeo, new T3.PointsMaterial({ color: 0xe7cd8f, size: .035, transparent: true, opacity: .7, depthWrite: false })); S.add(dust);
  fixColors(S);
  let W = 0, H = 0, mob = false;
  const size = () => { W = innerWidth; H = innerHeight; R.setSize(W, H, false); C.aspect = W / H; mob = W < 900; C.fov = mob ? 50 : 36; C.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(document.documentElement); size();
  let mx = 0, my = 0, tx = 0, ty = 0; addEventListener('pointermove', e => { tx = e.clientX / W - .5; ty = e.clientY / H - .5; }, { passive: true });
  const dm = new T3.Object3D(); let t0 = null, ssy = scrollY, lifted = false;
  const frame = now => {
    const t = now / 1000; if (t0 === null) t0 = t; const e = RM ? 99 : t - t0, dt = 1 / 60;
    ssy += (scrollY - ssy) * (RM ? 1 : .08); const sp = ssy / H;
    mx += (tx - mx) * .05; my += (ty - my) * .05;
    const bx = mob ? 0 : 2.45, by = mob ? .95 : -1.2, sc = mob ? .72 : .86;
    U.position.set(bx - sp * (mob ? 0 : 1), by + sp * 3.4 + Math.sin(e * .6) * .04, -sp * 2.5);
    U.scale.setScalar(sc * (1 - Math.min(sp, 1.4) * .15));
    U.rotation.y = Math.sin(e * .22) * .32 + mx * .5 + sp * 1.6 - .15;
    U.rotation.x = .06 + my * .08;
    /* drop-in entrance: each pack lands on the pedestal in turn */
    items.forEach(it => { const k = outBack((e - .3 - it.d) / .9); it.o.g.position.y = (1 - k) * 4.5; it.o.g.visible = k > 0 || RM; });
    if (!RM) { const kc = outBack((e - 1.8) / .6); const b = items[0].o; b.cork.position.y = 2.5 + (1 - kc) * .9; b.wax.scale.y = cl(e, 2.2, 2.9); b.wax.visible = b.wax.scale.y > .01; }
    glint.position.set(U.position.x + Math.sin(e * .45) * 3.2, U.position.y + 2, 2.2);
    leaves.forEach(L => { const d = L.userData; d.a += d.sp * dt; d.y -= d.fall * dt; if (d.y < -8) d.y = 8;
      L.position.set(Math.cos(d.a) * d.r + (mob ? 0 : 1), d.y + sp * 2.6, d.z + Math.sin(d.a) * 1.5); L.rotation.set(d.rx + e * d.vr, d.ry + e * d.vr * .7, Math.sin(e + d.rx) * .6); });
    for (let i = 0; i < GN; i++) { const g = gd[i]; g.y += g.v * dt; if (g.y > 13) g.y = -13; dm.position.set(g.x + Math.sin(e * .4 + g.w) * .3, g.y + sp * 3.5, g.z); dm.rotation.set(g.r + e * .6, g.r, g.r + e * .4); dm.updateMatrix(); grains.setMatrixAt(i, dm.matrix); }
    grains.instanceMatrix.needsUpdate = true; dust.rotation.y = e * .02; dust.position.y = sp * 4.2;
    C.position.x = mx * .6; C.position.y = 1.3 - my * .4; C.lookAt(0, 0, 0);
    R.render(S, C);
    if (!lifted) { lifted = true; lift(); }
  };
  ready.then(() => {
    if (RM) { const f = () => requestAnimationFrame(frame); f(); addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); }
    else R.setAnimationLoop(() => frame(performance.now()));
  });
})();

/* ================= packing room ================= */
function stage(cv, kind, stepsEl) {
  const R = renderer(cv); if (!R) return null;
  const S = new T3.Scene(); S.environment = envFor(R); lights(S);
  const C = new T3.PerspectiveCamera(30, 1, .1, 50); C.position.set(0, 4.5, 7.6); C.lookAt(0, 1.45, 0);
  const gold = M.gold();
  const bt = tex(256, 16, (x, w, h) => { x.fillStyle = '#0c1d14'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b3526'; for (let i = 0; i < w; i += 32) x.fillRect(i, 0, 4, h); }, [4, 1]);
  const bm = new T3.MeshStandardMaterial({ color: 0x0c1d14, roughness: .8, envMapIntensity: .2 });
  const belt = new T3.Mesh(new T3.BoxGeometry(14, 2, 1.6), [bm, bm, new T3.MeshStandardMaterial({ map: bt, roughness: .8, envMapIntensity: .2 }), bm, bm, bm]); belt.position.y = -1; S.add(belt);
  [.82, -.82].forEach(z => { const r = new T3.Mesh(new T3.BoxGeometry(14, .06, .06), gold); r.position.set(0, 0, z); S.add(r); });
  const pack = new T3.Group(); S.add(pack);
  const fade = (ms, a) => ms.forEach(m => { m.transparent = true; m.opacity = a; });
  let tick;
  if (kind === 'g') {
    const P = pouch({ open: true, title: 'Heritage Millets', sub: 'Unpolished · 500 g' }); pack.add(P.g);
    const gt = grainTex(['#e6c77f', '#b88f45', '#d9b66a', '#f0d99a']);
    const fm = new T3.MeshStandardMaterial({ map: gt, roughness: .85, envMapIntensity: .25 });
    const fill = new T3.Mesh(new T3.BoxGeometry(P.W * .9, 1, P.D * .62).translate(0, .5, 0), fm); fill.position.y = .03; pack.add(fill);
    const mound = new T3.Mesh(new T3.SphereGeometry(.5, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), fm); mound.scale.set(1.15, .16, .4); pack.add(mound);
    const hop = new T3.Mesh(new T3.CylinderGeometry(.72, .12, .95, 48, 1, true), new T3.MeshStandardMaterial({ color: 0xc9a55c, metalness: 1, roughness: .3, side: T3.DoubleSide })); hop.position.y = 3.6; S.add(hop);
    const hr = new T3.Mesh(new T3.TorusGeometry(.72, .04, 12, 64), gold); hr.rotation.x = Math.PI / 2; hr.position.y = 4.08; S.add(hr);
    const N = 420, gg = new T3.SphereGeometry(.034, 8, 6); gg.scale(1, 1.6, 1);
    const gm = new T3.InstancedMesh(gg, new T3.MeshStandardMaterial({ color: 0xb5863c, roughness: .6, envMapIntensity: .3 }), N); S.add(gm);
    const G = []; for (let i = 0; i < N; i++) G.push({ a: 0, x: 0, y: -9, z: 0, vy: 0, vx: 0, r: Math.random() * 6 });
    const o = new T3.Object3D(); let acc = 0, gi = 0;
    tick = (u, dt) => {
      const f = cl(u, 1.3, 5.6), top = .03 + f * 1.0;
      fill.scale.y = Math.max(f, .001); fill.visible = mound.visible = f > .002; mound.position.y = top;
      P.setClose(cl(u, 5.7, 6.4));
      const cr = cl(u, 6.3, 6.6); P.crimp.scale.set(1, Math.max(cr, .001), 1); P.crimp.visible = cr > 0;
      const lt = cl(u, 6.6, 7.3); fade(P.mats, lt); P.label.visible = P.seal.visible = lt > 0; P.seal.scale.setScalar(.6 + .4 * outBack(lt));
      if (u > 1.3 && u < 5.4) { acc += dt * 110; while (acc > 1) { acc--; const g = G[gi = (gi + 1) % N]; g.a = 1; g.x = (Math.random() - .5) * .14; g.z = (Math.random() - .5) * .14; g.y = 3.1; g.vy = -1.5 - Math.random(); g.vx = (Math.random() - .5) * .25; } }
      for (let i = 0; i < N; i++) { const g = G[i]; if (g.a) { g.vy -= 9.8 * dt; g.y += g.vy * dt; g.x += g.vx * dt; if (g.y < top + .05) { g.a = 0; g.y = -9; } }
        o.position.set(g.x, g.y, g.z); o.rotation.set(g.r + g.y, g.r, 0); o.updateMatrix(); gm.setMatrixAt(i, o.matrix); }
      gm.instanceMatrix.needsUpdate = true;
    };
  } else {
    const plane = new T3.Plane(new T3.Vector3(0, -1, 0), 0);
    const B = bottle({ plane, title: 'Groundnut Oil', sub: 'Wood-pressed · 1 L' }); pack.add(B.g);
    const sc = new T3.Color('#d99a18');
    const surf = new T3.Mesh(new T3.CircleGeometry(1, 48), new T3.MeshStandardMaterial({ color: sc, emissive: sc.clone().multiplyScalar(.3), roughness: .08, envMapIntensity: .6 })); surf.rotation.x = -Math.PI / 2; surf.renderOrder = 2; pack.add(surf);
    const rad = y => { for (let i = 1; i < BOT.length; i++) if (y <= BOT[i][1]) { const a = BOT[i - 1], b = BOT[i]; return lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1] || 1)) - .03; } return .12; };
    const noz = new T3.Mesh(new T3.CylinderGeometry(.08, .12, .5, 32), gold); noz.position.y = 3.6; S.add(noz);
    const pipe = new T3.Mesh(new T3.CylinderGeometry(.07, .07, 3, 24), gold); pipe.rotation.z = Math.PI / 2; pipe.position.set(-1.5, 3.85, 0); S.add(pipe);
    const sg = new T3.CylinderGeometry(1, 1, 1, 16, 1, true); sg.translate(0, -.5, 0);
    const stream = new T3.Mesh(sg, new T3.MeshStandardMaterial({ color: sc, emissive: sc.clone().multiplyScalar(.35), roughness: .1, envMapIntensity: .5, transparent: true, opacity: .92 })); S.add(stream);
    const rip = new T3.Mesh(new T3.RingGeometry(.8, 1, 40), new T3.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: .5, side: T3.DoubleSide })); rip.rotation.x = -Math.PI / 2; S.add(rip);
    const T0 = 3.35;
    tick = (u, dt, t) => {
      const f = cl(u, 1.4, 5.6), L = .06 + f * 1.3; plane.constant = L; B.oil.visible = surf.visible = f > .002; surf.position.y = L; surf.scale.setScalar(rad(L));
      const hd = Math.max(L, T0 - (u - 1.2) * 9), tl = Math.min(T0, T0 - (u - 5.6) * 9), on = u > 1.2 && tl > L + .02 && hd < T0;
      stream.visible = on && pack.position.x === 0;
      if (on) { stream.position.y = tl; stream.scale.set(.034 + Math.sin(t * 30) * .004, Math.max(tl - hd, .001), .034); }
      rip.visible = stream.visible && hd <= L + .01; rip.position.y = L + .01; const ph = (t * 2.2) % 1; rip.scale.setScalar(.04 + ph * .28); rip.material.opacity = .5 * (1 - ph);
      const ck = cl(u, 5.8, 6.25); B.cork.position.y = 2.5 + (1 - ck) * .7; B.cork.visible = ck > 0;
      const wk = cl(u, 6.25, 6.75); B.wax.scale.y = Math.max(wk, .001); B.wax.visible = wk > 0;
      const lt = cl(u, 6.7, 7.4); fade(B.mats, lt); B.label.visible = B.twine.visible = lt > 0;
    };
  }
  fixColors(S);
  const T = 10;
  const size = () => { const r = cv.parentElement.getBoundingClientRect(); R.setSize(r.width, r.height, false); C.aspect = r.width / r.height; C.fov = C.aspect < 1 ? 40 : 30; C.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(cv.parentElement); size();
  const sp = [...stepsEl.children]; let last = -1;
  return { render(t, dt) {
    const u = t % T;
    const xin = u < 1 ? -6 * (1 - sm(u)) : u > 9 ? 6 * sm(u - 9) : 0; pack.position.x = Math.abs(xin) < 1e-4 ? 0 : xin;
    if (u < 1 || u > 9) bt.offset.x -= dt * .43;
    pack.rotation.y = u > 7.5 && u < 9 ? Math.sin((u - 7.5) / 1.5 * Math.PI) * .55 : 0;
    tick(u, dt, t);
    const st = u < 5.65 ? 0 : u < 6.65 ? 1 : u < 7.45 ? 2 : 3;
    if (st !== last) { last = st; sp.forEach((s, i) => s.classList.toggle('on', i === st)); }
    R.render(S, C);
  } };
}
ready.then(() => {
  const cG = document.getElementById('stG'), cO = document.getElementById('stO'); if (!cG || !cO) return;
  const sts = [stage(cG, 'g', document.getElementById('sgG')), stage(cO, 'o', document.getElementById('sgO'))];
  const vis = [false, false];
  const io = new IntersectionObserver(es => es.forEach(e => { vis[e.target === cO ? 1 : 0] = e.isIntersecting; }), { rootMargin: '100px' });
  io.observe(cG); io.observe(cO);
  if (RM) { const f = () => sts.forEach(s => s && s.render(8.2, 0)); f(); addEventListener('resize', f); return; }
  let last = performance.now(), tt = 0;
  const loop = now => { const dt = Math.min((now - last) / 1000, .05); last = now; tt += dt; sts.forEach((s, i) => { if (s && vis[i]) s.render(tt + i * 1.7, dt); }); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
});

/* ================= collection: render each pack once to an image ================= */
ready.then(() => {
  const P = window.GR_P; if (!P) return;
  const cv = document.createElement('canvas'); const R = renderer(cv, { preserveDrawingBuffer: true }); if (!R) return;
  R.setPixelRatio(1); const w = 420, h = 520; R.setSize(w, h, false);
  const S = new T3.Scene(); S.environment = envFor(R); lights(S);
  const C = new T3.PerspectiveCamera(26, w / h, .1, 50);
  const box = new T3.Box3(), ctr = new T3.Vector3(), sz = new T3.Vector3();
  P.forEach((p, i) => {
    const slot = document.querySelector(`.card .jar[data-i="${i}"]`); if (!slot) return;
    const g = build(p); g.rotation.y = -.3; S.add(g); fixColors(g);
    box.setFromObject(g); box.getCenter(ctr); box.getSize(sz);
    const fit = Math.max(sz.y, sz.x * h / w) * 1.08, dist = fit / 2 / Math.tan(T3.MathUtils.degToRad(C.fov / 2));
    C.position.set(ctr.x, ctr.y + dist * .2, ctr.z + dist); C.lookAt(ctr);
    R.render(S, C);
    const img = new Image(); img.alt = ''; img.src = cv.toDataURL('image/png'); slot.innerHTML = ''; slot.appendChild(img);
    S.remove(g);
  });
  R.dispose();
});
})();
