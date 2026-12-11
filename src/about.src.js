import * as THREE from 'three';

/* ==========================================================================
   About page engine
   - liquid type (WebGL planes + pointer trail texture)
   - 3D blob + orbiting posters, driven by scroll chapters
   - scroll, mouse and motion triggers
   ========================================================================== */

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const mobileMQ = window.matchMedia('(max-width: 899px)');
const textMQ = window.matchMedia('(max-width: 699px)');
const $ = (s, c) => (c || document).querySelector(s);
const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
const now = () => performance.now() / 1000;

let lenis = null;
let menuOpen = false;
const dbg = (window.__about = { gl: false, frames: 0, lines: 0 });

/* ------------------------------------------------------------ curtain */
const curtain = $('.curtain');
function arrive() {
  let had = false;
  try { had = !!sessionStorage.getItem('mt-curtain'); sessionStorage.removeItem('mt-curtain'); } catch (e) {}
  if (had && curtain && !reduce) {
    void curtain.offsetWidth;
    curtain.classList.add('leave');
    setTimeout(() => { root.classList.remove('curtain-in'); curtain.classList.remove('leave'); }, 1000);
  } else {
    root.classList.remove('curtain-in');
  }
}
function leaveTo(href) {
  if (reduce || !curtain) { location.href = href; return; }
  try { sessionStorage.setItem('mt-curtain', '1'); } catch (e) {}
  curtain.classList.add('cover');
  setTimeout(() => { location.href = href; }, 720);
}
window.addEventListener('pageshow', (e) => {
  if (e.persisted && curtain) { curtain.classList.remove('cover'); root.classList.remove('curtain-in'); }
});

/* --------------------------------------------------------------- scroll */
function lockScroll(on) {
  if (lenis) { on ? lenis.stop() : lenis.start(); } else { document.body.style.overflow = on ? 'hidden' : ''; }
}
function goTo(hash) {
  const t = hash === '#top' ? 0 : $(hash);
  if (t === null) return;
  if (lenis) lenis.scrollTo(t, { duration: 1.8, easing: (x) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x)) });
  else if (t === 0) window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
}

/* ---------------------------------------------------------------- menu */
const menu = $('#menu'), menuBtn = $('.menu-btn'), menuX = $('.menu-x');
function openMenu() {
  menuOpen = true; menu.classList.add('on'); menuBtn.setAttribute('aria-expanded', 'true'); lockScroll(true);
  if (hasGsap && !reduce) {
    gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'power4.inOut' });
    gsap.fromTo('.menu ul a', { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.07, delay: 0.25 });
  } else { menu.style.clipPath = 'none'; }
  setTimeout(() => { const a = $('.menu a'); if (a) a.focus({ preventScroll: true }); }, 80);
}
function closeMenu(cb) {
  if (!menuOpen) { if (cb) cb(); return; }
  menuOpen = false; menuBtn.setAttribute('aria-expanded', 'false');
  const done = () => { menu.classList.remove('on'); lockScroll(false); if (cb) cb(); };
  if (hasGsap && !reduce) gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.6, ease: 'power4.inOut', onComplete: done }); else done();
}
menuBtn.addEventListener('click', openMenu);
menuX.addEventListener('click', () => closeMenu());
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) closeMenu(); });

document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.target === '_blank' || a.hasAttribute('download')) return;
  const href = a.getAttribute('href');
  if (!href || /^(mailto:|tel:|https?:)/.test(href)) return;
  e.preventDefault();
  if (href.charAt(0) === '#') { if (href.length > 1) closeMenu(() => goTo(href)); return; }
  const u = new URL(a.href, location.href);
  if (u.pathname === location.pathname) { closeMenu(() => goTo(u.hash || '#top')); return; }
  closeMenu(() => leaveTo(href));
});

/* -------------------------------------------------------------- cursor */
if (fine && hasGsap) {
  root.classList.add('has-cursor');
  const cur = $('.cur'), ring = $('.cur-ring'), lab = $('span', ring);
  const cx = gsap.quickTo(cur, 'x', { duration: 0.12, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: 0.12, ease: 'power3' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
  let shown = false;
  window.addEventListener('mousemove', (e) => {
    if (!shown) { shown = true; gsap.set([cur, ring], { x: e.clientX, y: e.clientY }); root.classList.add('cur-on'); }
    cx(e.clientX); cy(e.clientY); rx(e.clientX); ry(e.clientY);
  }, { passive: true });
  document.addEventListener('mouseover', (e) => {
    const t = e.target.closest ? e.target.closest('[data-cursor],a,button') : null;
    const label = t && t.getAttribute('data-cursor');
    if (label) { lab.textContent = label; ring.classList.add('lbl'); gsap.to(ring, { scale: 2.1, duration: 0.4, ease: 'power3.out' }); }
    else if (t) { ring.classList.remove('lbl'); gsap.to(ring, { scale: 1.5, duration: 0.4, ease: 'power3.out' }); }
    else { ring.classList.remove('lbl'); gsap.to(ring, { scale: 1, duration: 0.4, ease: 'power3.out' }); }
  });
  document.addEventListener('mouseleave', () => gsap.to([cur, ring], { opacity: 0, duration: 0.2 }));
  document.addEventListener('mouseenter', () => gsap.to([cur, ring], { opacity: 1, duration: 0.2 }));
  $$('[data-mag]').forEach((b) => {
    b.addEventListener('mousemove', (e) => {
      const r = b.getBoundingClientRect();
      gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4, ease: 'power3.out' });
    });
    b.addEventListener('mouseleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,0.4)' }));
  });
}

/* ---------------------------------------------------------- helpers */
function splitWords(el) {
  const out = [];
  (function walk(node) {
    Array.from(node.childNodes).forEach((ch) => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach((pt) => {
          if (!pt) return;
          if (/^\s+$/.test(pt)) { frag.appendChild(document.createTextNode(' ')); return; }
          const s = document.createElement('span'); s.className = 'w'; s.textContent = pt; frag.appendChild(s); out.push(s);
        });
        node.replaceChild(frag, ch);
      } else if (ch.nodeType === 1) { walk(ch); }
    });
  })(el);
  return out;
}

/* =========================================================================
   WebGL
   ========================================================================= */
const SIMPLEX = `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);
  const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;
  vec4 s1=floor(b1)*2.+1.;
  vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);
  m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const TEXT_VERT = `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const TEXT_FRAG = `
uniform sampler2D uTex;
uniform sampler2D uTrail;
uniform vec2 uRes;
uniform vec2 uTexel;
uniform vec3 uFg;
uniform vec3 uHalo;
uniform vec3 uGlyph;
uniform vec3 uFr1;
uniform vec3 uFr2;
uniform float uTime;
uniform float uVel;
uniform float uN;
uniform float uAsp;
uniform float uAmt;
uniform vec4 uLn;
varying vec2 vUv;

void main(){
  vec2 suv = gl_FragCoord.xy / uRes;
  float t0 = texture2D(uTrail, suv).r;
  vec2 e = uTexel * 5.0;
  vec2 g = vec2(
    texture2D(uTrail, suv + vec2(e.x, 0.0)).r - texture2D(uTrail, suv - vec2(e.x, 0.0)).r,
    texture2D(uTrail, suv + vec2(0.0, e.y)).r - texture2D(uTrail, suv - vec2(0.0, e.y)).r
  );

  float li = clamp(floor((1.0 - vUv.y) * uN), 0.0, uN - 1.0);
  float lp = li < 0.5 ? uLn.x : (li < 1.5 ? uLn.y : (li < 2.5 ? uLn.z : uLn.w));
  float shift = (1.0 - lp) * (1.2 / uN);
  float li2 = floor((1.0 - (vUv.y + shift)) * uN);
  float vis = step(li - 0.5, li2);

  float v = clamp(uVel, -1.0, 1.0);
  vec2 uv = vUv + vec2(0.0, shift);
  uv.x += sin(vUv.y * 160.0 + uTime * 9.0) * 0.0035 * abs(v);
  uv -= g * 0.12 * uAmt;

  vec2 sp = g * 0.04 * uAmt + vec2(v * 0.012, 0.0);
  float aR = texture2D(uTex, uv + sp).a;
  float aG = texture2D(uTex, uv).a;
  float aB = texture2D(uTex, uv - sp).a;
  float cov = aG * vis;
  float fr1 = max(aR - aG, 0.0) * vis;
  float fr2 = max(aB - aG, 0.0) * vis;
  float la = cov;

  vec2 rr = vec2(0.008, 0.008 / uAsp);
  float dil = aG;
  dil = max(dil, texture2D(uTex, uv + vec2( rr.x, 0.0)).a);
  dil = max(dil, texture2D(uTex, uv + vec2(-rr.x, 0.0)).a);
  dil = max(dil, texture2D(uTex, uv + vec2(0.0,  rr.y)).a);
  dil = max(dil, texture2D(uTex, uv + vec2(0.0, -rr.y)).a);
  dil = max(dil, texture2D(uTex, uv + rr * 0.7).a);
  dil = max(dil, texture2D(uTex, uv - rr * 0.7).a);
  dil = max(dil, texture2D(uTex, uv + vec2(rr.x, -rr.y) * 0.7).a);
  dil = max(dil, texture2D(uTex, uv + vec2(-rr.x, rr.y) * 0.7).a);
  dil *= vis;

  float m = smoothstep(0.16, 0.5, t0);

  /* letters outside the trail: plain type with a two-tone fringe where the liquid pulls the channels apart */
  vec3 pm = (uFg * cov + uFr1 * fr1 * (1.0 - cov) + uFr2 * fr2 * (1.0 - cov)) * (1.0 - m);
  float al = (cov + (fr1 + fr2) * (1.0 - cov)) * (1.0 - m);

  /* inside the trail: a bled halo of ink with the letters sitting on top */
  float haloA = dil * m;
  float ga = cov * m;
  pm += uGlyph * cov * m + (uFr1 * fr1 + uFr2 * fr2) * (1.0 - cov) * m + uHalo * haloA * (1.0 - ga);
  al += ga + (fr1 + fr2) * (1.0 - cov) * m + haloA * (1.0 - ga);

  /* hot rim where the liquid is thinnest */
  float rim = smoothstep(0.08, 0.18, t0) * (1.0 - smoothstep(0.18, 0.34, t0));
  vec3 rc = mix(vec3(1.0, 0.33, 0.4), vec3(1.0, 0.9, 0.86), 0.5 + 0.5 * sin(t0 * 9.0 + uTime * 0.7 + vUv.x * 4.0));
  float ra = rim * 0.6 * dil;
  pm += rc * ra;
  al += ra;

  gl_FragColor = vec4(min(pm, vec3(1.0)), min(al, 1.0));
}`;

const BLOB_VERT = `
uniform float uTime;
uniform float uAmp;
uniform float uBulge;
uniform float uSpike;
uniform vec2 uMouse;
varying vec3 vN;
varying vec3 vView;
varying float vD;
varying vec3 vP;
${SIMPLEX}
float disp(vec3 p){
  float n = snoise(p * 1.15 + vec3(0.0, uTime * 0.35, uTime * 0.12));
  float n2 = snoise(p * 2.2 - vec3(uTime * 0.25, 0.0, uTime * 0.18)) * 0.2;
  float dm = distance(p.xy, uMouse);
  float b = uBulge * exp(-dm * dm * 2.4) * smoothstep(-0.25, 0.55, p.z);
  float sp = uSpike * snoise(p * 4.2 + uTime * 2.6) * 0.22;
  return (n + n2) * uAmp + b + sp;
}
void main(){
  vec3 nn = normalize(position);
  float d = disp(nn);
  vec3 pos = nn * (1.0 + d);
  vec3 t = normalize(cross(nn, abs(nn.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 bt = normalize(cross(nn, t));
  float e = 0.025;
  vec3 n1 = normalize(nn + t * e);
  vec3 n2 = normalize(nn + bt * e);
  vec3 p1 = n1 * (1.0 + disp(n1));
  vec3 p2 = n2 * (1.0 + disp(n2));
  vec3 nrm = normalize(cross(p1 - pos, p2 - pos));
  if (dot(nrm, nn) < 0.0) nrm = -nrm;
  vN = normalize(normalMatrix * nrm);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vView = -mv.xyz;
  vD = d;
  vP = nn;
  gl_Position = projectionMatrix * mv;
}`;

const BLOB_FRAG = `
uniform float uTime;
uniform float uGone;
varying vec3 vP;
${SIMPLEX}
uniform float uHue;
uniform float uSplit;
varying vec3 vN;
varying vec3 vView;
varying float vD;
vec3 env(vec3 r){
  float s = sin(uTime * 0.18), c = cos(uTime * 0.18);
  r = vec3(c * r.x - s * r.z, r.y, s * r.x + c * r.z);
  float h = r.y * 0.5 + 0.5;
  vec3 col = mix(vec3(0.012, 0.008, 0.01), vec3(0.8, 0.78, 0.74), smoothstep(0.14, 0.95, h));
  float l1 = smoothstep(0.55, 0.92, dot(normalize(r), normalize(vec3(0.6, 0.7, 0.4))));
  float l2 = smoothstep(0.7, 0.96, dot(normalize(r), normalize(vec3(-0.8, 0.2, 0.5))));
  float l3 = smoothstep(0.78, 0.97, dot(normalize(r), normalize(vec3(0.1, -0.5, 0.85))));
  col += vec3(1.0, 0.98, 0.95) * l1 * 1.25 + vec3(1.0, 0.1, 0.18) * l2 * 1.15 + vec3(0.9, 0.12, 0.2) * l3 * 0.8;
  col += vec3(0.92, 0.9, 0.84) * smoothstep(0.14, 0.0, abs(r.y + 0.12)) * 0.4;
  col = mix(col, vec3(0.34, 0.03, 0.06), smoothstep(0.1, -0.8, r.y) * 0.6);
  return col;
}
void main(){
  float nd = snoise(vP * 3.1 + vec3(0.0, uTime * 0.2, 0.0)) * 0.5 + 0.5;
  float th = uGone * 1.2 - 0.1;
  if (nd < th) discard;
  vec3 n = normalize(vN);
  vec3 v = normalize(vView);
  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  vec3 r = reflect(-v, n);
  vec3 rr = reflect(-v, normalize(n + vec3(uSplit, 0.0, 0.0)));
  vec3 rb = reflect(-v, normalize(n - vec3(uSplit, 0.0, 0.0)));
  vec3 col = vec3(env(rr).r, env(r).g, env(rb).b);
  float tw = 0.5 + 0.5 * cos(6.28318 * (fres * 1.1 + vD * 1.6 + uHue));
  vec3 iri = mix(vec3(1.0), vec3(1.0, 0.42, 0.46), tw);
  col = mix(col, col * iri * 1.35, 0.3 * (0.35 + fres));
  col += fres * vec3(0.95, 0.12, 0.22) * 0.6;
  float edge = (1.0 - smoothstep(0.0, 0.07, nd - th)) * step(0.001, uGone);
  col = mix(col, vec3(1.0, 0.33, 0.4) * 1.4, edge);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

const PT_VERT = `
uniform float uTime;
uniform float uAmp;
uniform float uBulge;
uniform float uSpike;
uniform vec2 uMouse;
uniform float uPix;
uniform float uCell;
uniform float uDpr;
uniform vec2 uView;
attribute float aRnd;
varying float vRnd;
varying float vDepth;
${SIMPLEX}
float disp(vec3 p){
  float n = snoise(p * 1.15 + vec3(0.0, uTime * 0.35, uTime * 0.12));
  float n2 = snoise(p * 2.2 - vec3(uTime * 0.25, 0.0, uTime * 0.18)) * 0.2;
  float dm = distance(p.xy, uMouse);
  float b = uBulge * exp(-dm * dm * 2.4) * smoothstep(-0.25, 0.55, p.z);
  float sp = uSpike * snoise(p * 4.2 + uTime * 2.6) * 0.22;
  return (n + n2) * uAmp + b + sp;
}
void main(){
  vec3 nn = normalize(position);
  float d = disp(nn);
  float a = atan(nn.y, nn.x);
  float arm = pow(abs(cos(a * 4.0 + uTime * 0.15)), 9.0) * (1.0 - abs(nn.z) * 0.5);
  float fill = aRnd < 0.42 ? (0.25 + aRnd * 1.7) : 1.0;
  vec3 pos = nn * (1.0 + d) * mix(1.0, fill * (0.55 + arm * 1.85), uPix);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vec4 cp = projectionMatrix * mv;
  vec2 sc = (cp.xy / cp.w * 0.5 + 0.5) * uView;
  vec2 sn = (floor(sc / uCell) + 0.5) * uCell;
  sc = mix(sc, sn, smoothstep(0.15, 0.85, uPix));
  cp.xy = ((sc / uView) * 2.0 - 1.0) * cp.w;
  gl_Position = cp;
  vRnd = aRnd;
  vDepth = clamp(pos.z * 0.5 + 0.5, 0.0, 1.0);
  float dotSize = (1.6 + aRnd * 2.2) * (0.55 + vDepth * 0.7);
  gl_PointSize = mix(dotSize, uCell * 0.96, smoothstep(0.2, 0.8, uPix)) * uDpr;
}`;

const PT_FRAG = `
uniform float uTime;
uniform float uPix;
uniform float uShow;
uniform sampler2D uGlyphs;
varying float vRnd;
varying float vDepth;
void main(){
  vec2 pc = gl_PointCoord;
  float r = length(pc - 0.5);
  float dotA = smoothstep(0.5, 0.18, r);
  float flick = floor(uTime * 2.6 + vRnd * 37.0);
  float gi = floor(fract(sin(flick * 12.9898 + vRnd * 78.233) * 43758.5453) * 8.0);
  vec2 guv = vec2((gi + pc.x) / 8.0, 1.0 - pc.y);
  float gA = texture2D(uGlyphs, guv).a;
  float halo = smoothstep(0.75, 0.0, r) * 0.28;
  float pm = smoothstep(0.35, 0.75, uPix);
  vec3 dotCol = mix(vec3(0.62, 0.2, 0.24), vec3(0.95, 0.93, 0.88), vDepth);
  vec3 hot = mix(vec3(1.0, 0.27, 0.22), vec3(1.0, 0.8, 0.66), step(0.86, vRnd));
  float a = mix(dotA * (0.35 + vDepth * 0.65), (gA + halo) * (vRnd < 0.42 ? 0.45 : 0.85), pm) * uShow;
  vec3 col = mix(dotCol, hot * (1.0 + gA * 0.5), pm);
  if (a < 0.01) discard;
  gl_FragColor = vec4(col * a, a);
}`;

/* shared GL state */
let renderer = null, scene = null, camera = null;
let vw = window.innerWidth, vh = window.innerHeight;
const bufSize = new THREE.Vector2();
const uRes = { value: new THREE.Vector2(1, 1) };
const uTexel = { value: new THREE.Vector2(1, 1) };
const uTrail = { value: null };
const uTime = { value: 0 };
const uVel = { value: 0 };
const planes = [];
let blob = null, blobMat = null, orbit = null, pts = null, ptsMat = null;
const orbitPool = [];
const stickers = [];
const trail = { w: 0, h: 0, field: null, data: null, tex: null };
const ptr = { x: 0, y: 0, lx: 0, ly: 0, t: -99, has: false, down: false, auto: false, nx: 0, ny: 0 };
const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
const cur = { x: 0.72, y: 0.58, r: 0.27, amp: 0.28, hue: 0, orb: 0, pt: 0, pix: 0, spl: 0.01, bulge: 0, spike: 0, intro: 0 };
const metrics = { man: 0, manB: 0, story: 0, storyB: 0, nums: 0, out: 0 };
let burst = 0;
let glRender = true;
let lastS = 0, velS = 0;

const C_FG = new THREE.Vector3(231 / 255, 228 / 255, 218 / 255);
const C_INK = new THREE.Vector3(11 / 255, 11 / 255, 11 / 255);
const C_RED = new THREE.Vector3(201 / 255, 19 / 255, 43 / 255);
const C_RED2 = new THREE.Vector3(1, 0.33, 0.4);
const C_REDD = new THREE.Vector3(0.5, 0.05, 0.1);
const C_LIGHT = new THREE.Vector3(1, 0.9, 0.86);

function setFont(g, size) {
  g.font = '850 ' + size + 'px Archivo, "Helvetica Neue", Arial, sans-serif';
  if ('fontStretch' in g) g.fontStretch = 'semi-expanded';
  if ('letterSpacing' in g) g.letterSpacing = (-0.02 * size) + 'px';
}

const measureCtx = document.createElement('canvas').getContext('2d');
function buildPlaneTexture(p) {
  const mob = textMQ.matches;
  const lines = (mob ? p.dm : p.dd).split('|');
  const offs = mob ? p.om : p.od;
  const W = p.el.clientWidth;
  if (W < 10) return;
  const cap = parseFloat(p.el.getAttribute('data-cap')) || 220;
  const raw = lines.map((l) => l.replace(/^~/, ''));
  const outl = lines.map((l) => l.charAt(0) === '~');
  setFont(measureCtx, 100);
  let size = cap;
  raw.forEach((l, i) => {
    const w100 = measureCtx.measureText(l).width;
    const room = W * (1 - (offs[i] || 0));
    size = Math.min(size, (room / w100) * 100 * 0.985);
  });
  size = Math.max(24, size);
  const lh = size * 0.86;
  const H = Math.ceil(lh * lines.length);
  p.el.style.height = H + 'px';
  const dpr = Math.min(window.devicePixelRatio || 1, mobileMQ.matches ? 1.6 : 2);
  const maxT = renderer.capabilities.maxTextureSize || 4096;
  const k = Math.min(dpr, maxT / Math.max(W, H));
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(W * k); cv.height = Math.ceil(H * k);
  const g = cv.getContext('2d');
  g.scale(k, k);
  setFont(g, size);
  g.textBaseline = 'alphabetic';
  g.fillStyle = '#fff'; g.strokeStyle = '#fff';
  g.lineJoin = 'round';
  const cap70 = size * 0.7;
  raw.forEach((l, i) => {
    const x = (offs[i] || 0) * W;
    const y = i * lh + (lh + cap70) / 2;
    if (outl[i]) { g.lineWidth = Math.max(1.5, size * 0.02); g.strokeText(l, x, y); } else { g.fillText(l, x, y); }
  });
  if (p.tex) p.tex.dispose();
  const tex = new THREE.CanvasTexture(cv);
  tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  p.tex = tex;
  p.mat.uniforms.uTex.value = tex;
  p.mat.uniforms.uN.value = lines.length;
  p.mat.uniforms.uAsp.value = H / W;
  p.n = lines.length;
  p.h = H;
}

function makePlane(el) {
  const num = (s) => (s || '').split(',').filter((x) => x !== '').map(parseFloat);
  const p = {
    el, dd: el.getAttribute('data-d'), dm: el.getAttribute('data-m') || el.getAttribute('data-d'),
    od: num(el.getAttribute('data-offs')), om: num(el.getAttribute('data-offs-m')), n: 1, h: 0, tex: null
  };
  const onRed = el.id === 'lq-out';
  p.mat = new THREE.ShaderMaterial({
    vertexShader: TEXT_VERT, fragmentShader: TEXT_FRAG, depthTest: false, depthWrite: false, transparent: true,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    uniforms: {
      uTex: { value: null }, uTrail, uRes, uTexel, uTime, uVel,
      uFg: { value: C_FG }, uHalo: { value: onRed ? C_INK : C_RED }, uGlyph: { value: C_FG },
      uFr1: { value: onRed ? C_LIGHT : C_RED2 }, uFr2: { value: onRed ? C_INK : C_REDD },
      uN: { value: 1 }, uAsp: { value: 0.3 }, uAmt: { value: mobileMQ.matches ? 0.85 : 1 },
      uLn: { value: new THREE.Vector4(0, 0, 0, 0) }
    }
  });
  p.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), p.mat);
  p.mesh.renderOrder = 0; p.mesh.frustumCulled = false; p.mesh.visible = false;
  scene.add(p.mesh);
  planes.push(p);
  buildPlaneTexture(p);
  return p;
}

function allocTrail() {
  const k = mobileMQ.matches ? 0.2 : 0.26;
  trail.w = Math.max(48, Math.round(vw * k)); trail.h = Math.max(48, Math.round(vh * k));
  trail.field = new Float32Array(trail.w * trail.h);
  trail.data = new Uint8Array(trail.w * trail.h * 4);
  for (let i = 3; i < trail.data.length; i += 4) trail.data[i] = 255;
  if (trail.tex) trail.tex.dispose();
  trail.tex = new THREE.DataTexture(trail.data, trail.w, trail.h, THREE.RGBAFormat);
  trail.tex.magFilter = THREE.LinearFilter; trail.tex.minFilter = THREE.LinearFilter; trail.tex.generateMipmaps = false;
  trail.tex.needsUpdate = true;
  uTrail.value = trail.tex;
  uTexel.value.set(1 / trail.w, 1 / trail.h);
}

function stamp(sx, sy, rScreen, strength) {
  const { w, h, field } = trail;
  const cx = (sx / vw) * w, cy = (1 - sy / vh) * h;
  const r = (rScreen / vw) * w, r2 = r * r;
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(w - 1, Math.ceil(cx + r));
  const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(h - 1, Math.ceil(cy + r));
  for (let y = y0; y <= y1; y++) {
    const dy = y + 0.5 - cy;
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, d2 = dx * dx + dy * dy;
      if (d2 < r2) {
        let q = 1 - d2 / r2; q = q * q * strength;
        const idx = y * w + x;
        if (q > field[idx]) field[idx] = q;
      }
    }
  }
}

function stepTrail(dt, t) {
  const { w, h, field, data } = trail;
  const decay = Math.exp(-dt * 1.7);
  const n = w * h;
  for (let i = 0; i < n; i++) {
    let f = field[i] * decay;
    if (f < 0.004) f = 0;
    field[i] = f;
    data[i << 2] = (f * 255) | 0;
  }
  const baseR = Math.max(64, Math.min(vw, vh) * (mobileMQ.matches ? 0.16 : 0.105));
  if (ptr.has) {
    const dx = ptr.x - ptr.lx, dy = ptr.y - ptr.ly, dist = Math.hypot(dx, dy);
    if (dist > 0.4) {
      const speed = dist / Math.max(dt, 0.001);
      const rs = baseR * (ptr.auto ? 0.8 : 1) * (1 + clamp(speed / 2600, 0, 0.7));
      const str = (ptr.auto ? 0.62 : clamp(0.66 + speed / 3200, 0.66, 1));
      const steps = Math.max(1, Math.ceil(dist / (rs * 0.3)));
      for (let s = 1; s <= steps; s++) stamp(ptr.lx + (dx * s) / steps, ptr.ly + (dy * s) / steps, rs, str);
    }
    ptr.lx = ptr.x; ptr.ly = ptr.y;
  }
  trail.tex.needsUpdate = true;
}

/* blob keyframes, chosen by device class */
function keys() {
  const m = mobileMQ.matches;
  if (!m) {
    return {
      hero: { x: 0.84, y: 0.25, r: 0.18, amp: 0.28, hue: 0.0, orb: 0, pt: 0, pix: 0 },
      heroEnd: { x: 0.66, y: 0.46, r: 0.46, amp: 0.5, hue: 0.2, orb: 0, pt: 0, pix: 0 },
      ch: [
        { x: 0.74, y: 0.5, r: 0.3, amp: 0.34, hue: 0.0, orb: 0, pt: 1, pix: 0 },
        { x: 0.27, y: 0.52, r: 0.2, amp: 0.2, hue: 0.22, orb: 0, pt: 1, pix: 1 },
        { x: 0.7, y: 0.5, r: 0.22, amp: 0.3, hue: 0.45, orb: 1, pt: 0, pix: 1 },
        { x: 0.2, y: 0.54, r: 0.22, amp: 0.07, hue: 0.58, orb: 0, pt: 0, pix: 0 }
      ],
      out: { x: 0.84, y: 0.22, r: 0.17, amp: 0.36, hue: 0.1, orb: 0, pt: 0, pix: 0 }
    };
  }
  return {
    hero: { x: 0.5, y: 0.86, r: 0.12, amp: 0.28, hue: 0.0, orb: 0, pt: 0, pix: 0 },
    heroEnd: { x: 0.5, y: 0.5, r: 0.3, amp: 0.5, hue: 0.2, orb: 0, pt: 0, pix: 0 },
    ch: [
      { x: 0.5, y: 0.27, r: 0.19, amp: 0.34, hue: 0.0, orb: 0, pt: 1, pix: 0 },
      { x: 0.5, y: 0.28, r: 0.12, amp: 0.2, hue: 0.22, orb: 0, pt: 1, pix: 1 },
      { x: 0.5, y: 0.27, r: 0.13, amp: 0.3, hue: 0.45, orb: 1, pt: 0, pix: 1 },
      { x: 0.5, y: 0.27, r: 0.18, amp: 0.07, hue: 0.58, orb: 0, pt: 0, pix: 0 }
    ],
    out: { x: 0.8, y: 0.13, r: 0.1, amp: 0.36, hue: 0.1, orb: 0, pt: 0, pix: 0 }
  };
}
let K = null;
const mixK = (a, b, t) => {
  const o = {};
  for (const k in a) o[k] = a[k] + (b[k] - a[k]) * t;
  return o;
};
function blobTarget(S) {
  const H = vh;
  const { man, story, storyB, out } = metrics;
  if (S < man) return mixK(K.hero, K.heroEnd, smooth(clamp(S / Math.max(1, man), 0, 1)));
  if (S < story) return mixK(K.heroEnd, K.ch[0], smooth(clamp((S - man) / Math.max(1, story - man), 0, 1)));
  const sEnd = storyB - H;
  if (S <= sEnd) {
    const c = clamp((S - story) / Math.max(1, sEnd - story), 0, 1) * 3;
    const i = Math.min(2, Math.floor(c));
    return mixK(K.ch[i], K.ch[i + 1], smooth(c - i));
  }
  const p = clamp((S - (out - H * 1.2)) / (H * 1.2), 0, 1);
  return mixK(K.ch[3], K.out, smooth(p));
}

function loadStickers() {
  const n = mobileMQ.matches ? 4 : 6;
  const loader = new THREE.TextureLoader();
  const list = (window.__ORBIT_LIST || []).slice();
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const tmp = list[i]; list[i] = list[j]; list[j] = tmp; }
  list.forEach((src, i) => {
    const slot = { tex: null };
    orbitPool.push(slot);
    setTimeout(() => loader.load(src, (tex) => { tex.colorSpace = THREE.SRGBColorSpace; slot.tex = tex; }), i < n ? 0 : 1200 + i * 120);
  });
  orbit = new THREE.Group();
  orbit.visible = false;
  scene.add(orbit);
  for (let i = 0; i < n; i++) {
    const holder = new THREE.Group();
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.38), new THREE.MeshBasicMaterial({ color: 0xe7e4da, side: THREE.DoubleSide }));
    const mat = new THREE.MeshBasicMaterial({ color: 0x2a2a2a, side: THREE.DoubleSide });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.32), mat);
    face.position.z = 0.002;
    back.renderOrder = 2; face.renderOrder = 2;
    holder.add(back); holder.add(face);
    orbit.add(holder);
    stickers.push({ holder, mat, a: (i / n) * Math.PI * 2, wob: Math.random() * 6, lap: null, k: i });
  }
}
let poolNext = 0;
function nextTex(s) {
  const ready = orbitPool.filter((p) => p.tex);
  if (!ready.length) return;
  const inUse = new Set(stickers.map((x) => x.mat.map));
  for (let tries = 0; tries < ready.length; tries++) {
    const p = ready[poolNext++ % ready.length];
    if (!inUse.has(p.tex) || ready.length <= stickers.length) { s.mat.map = p.tex; s.mat.color.set(0xffffff); s.mat.needsUpdate = true; return; }
  }
}

function makeGlyphs() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64;
  const g = cv.getContext('2d');
  g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'square';
  const cell = (i, f) => { g.save(); g.translate(i * 64 + 32, 32); f(); g.restore(); };
  cell(0, () => { g.beginPath(); g.arc(0, 0, 17, 0, 6.2832); g.stroke(); });
  cell(1, () => { g.beginPath(); g.arc(0, 0, 15, 0, 6.2832); g.fill(); });
  cell(2, () => { g.fillRect(-26, -13, 52, 8); g.fillRect(-26, 5, 52, 8); });
  cell(3, () => { g.fillRect(-5, -26, 10, 52); });
  cell(4, () => { g.beginPath(); g.moveTo(-20, 24); g.lineTo(20, -24); g.stroke(); });
  cell(5, () => { g.strokeRect(-15, -19, 30, 38); });
  cell(6, () => { g.beginPath(); g.arc(0, 0, 19, 0, 6.2832); g.stroke(); g.beginPath(); g.arc(0, 0, 7, 0, 6.2832); g.fill(); });
  cell(7, () => { g.fillRect(-28, -4, 56, 8); });
  const tex = new THREE.CanvasTexture(cv);
  tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  return tex;
}

function makePoints() {
  const N = mobileMQ.matches ? 2600 : 5600;
  const pos = new Float32Array(N * 3), rnd = new Float32Array(N);
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - y * y), th = ga * i;
    pos[i * 3] = Math.cos(th) * rr; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(th) * rr;
    rnd[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 1));
  const bu = blobMat.uniforms;
  ptsMat = new THREE.ShaderMaterial({
    vertexShader: PT_VERT, fragmentShader: PT_FRAG, transparent: true, depthTest: false, depthWrite: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    uniforms: {
      uTime, uAmp: bu.uAmp, uBulge: bu.uBulge, uSpike: bu.uSpike, uMouse: bu.uMouse,
      uPix: { value: 0 }, uShow: { value: 0 }, uCell: { value: 10 }, uDpr: { value: 1 }, uView: { value: new THREE.Vector2(1, 1) },
      uGlyphs: { value: makeGlyphs() }
    }
  });
  pts = new THREE.Points(geo, ptsMat);
  pts.frustumCulled = false; pts.renderOrder = 1; pts.visible = false;
  scene.add(pts);
}

function measurePage() {
  const sy = window.scrollY;
  const top = (el) => (el ? el.getBoundingClientRect().top + sy : 0);
  const man = $('.a-man'), story = $('#story'), nums = $('.a-nums'), out = $('#outro');
  metrics.man = top(man); metrics.manB = man ? top(man) + man.offsetHeight : 0;
  metrics.story = top(story); metrics.storyB = story ? top(story) + story.offsetHeight : 0;
  metrics.nums = top(nums); metrics.out = top(out);
}

/* adaptive sharpness: if frames run long the canvas renders at lower resolution, and climbs back when there is headroom */
let adaptCap = 2, adaptEma = 16, adaptLow = 0, adaptHigh = 0, adaptT = 0;
function adapt(rawDt) {
  if (rawDt > 1.2) return; /* tab switch, ignore */
  adaptEma += (rawDt * 1000 - adaptEma) * 0.08;
  const minCap = mobileMQ.matches ? 0.8 : 1;
  if (adaptEma > 24) { adaptLow++; adaptHigh = 0; } else if (adaptEma < 14) { adaptHigh++; adaptLow = 0; } else { adaptLow = 0; adaptHigh = 0; }
  const nowT = performance.now();
  if (nowT - adaptT < 1500) return;
  if (adaptLow > 20) {
    const cur = renderer.getPixelRatio();
    if (cur > minCap + 0.01) { adaptCap = Math.max(minCap, cur * 0.82); adaptT = nowT; adaptLow = 0; adaptEma = 16; layout(false); }
  } else if (adaptHigh > 300 && adaptCap < 2) {
    adaptCap = Math.min(2, adaptCap * 1.15); adaptT = nowT; adaptHigh = 0; layout(false);
  }
}

let lastW = 0;
function layout(force) {
  vw = canvas.clientWidth || window.innerWidth; vh = canvas.clientHeight || window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, mobileMQ.matches ? 1.25 : 1.5, adaptCap);
  renderer.setPixelRatio(dpr);
  renderer.setSize(vw, vh, false);
  renderer.getDrawingBufferSize(bufSize);
  uRes.value.copy(bufSize);
  if (ptsMat) { ptsMat.uniforms.uView.value.copy(bufSize); ptsMat.uniforms.uDpr.value = renderer.getPixelRatio(); ptsMat.uniforms.uCell.value = (mobileMQ.matches ? 8 : 11) * renderer.getPixelRatio(); }
  camera.aspect = vw / vh;
  camera.position.z = vh / 2 / Math.tan(THREE.MathUtils.degToRad(14));
  camera.near = camera.position.z * 0.15; camera.far = camera.position.z * 4;
  camera.updateProjectionMatrix();
  K = keys();
  if (force || Math.abs(vw - lastW) > 1) {
    lastW = vw;
    allocTrail();
    planes.forEach(buildPlaneTexture);
  }
  measurePage();
}

const canvas = $('#gl');

function initGL() {
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('no webgl');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: (window.devicePixelRatio || 1) < 1.5, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(28, 1, 10, 10000);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); root.classList.remove('gl-on'); root.classList.add('nogl'); dbg.gl = false; });

  vw = canvas.clientWidth || window.innerWidth; vh = canvas.clientHeight || window.innerHeight;
  K = keys();
  allocTrail();
  $$('.lq').forEach(makePlane);

  const detail = mobileMQ.matches ? 18 : 34;
  blobMat = new THREE.ShaderMaterial({
    vertexShader: BLOB_VERT, fragmentShader: BLOB_FRAG,
    uniforms: {
      uTime, uAmp: { value: 0.3 }, uBulge: { value: 0 }, uSpike: { value: 0 }, uMouse: { value: new THREE.Vector2(9, 9) },
      uHue: { value: 0 }, uSplit: { value: 0.01 }, uGone: { value: 0 }
    }
  });
  blob = new THREE.Mesh(new THREE.IcosahedronGeometry(1, detail), blobMat);
  blob.renderOrder = 1; blob.frustumCulled = false; blob.scale.setScalar(0.001);
  scene.add(blob);
  makePoints();
  loadStickers();
  layout(true);
  dbg.gl = true;
  return true;
}

/* ---- pointer, motion */
function setPtr(x, y) {
  if (!ptr.has || ptr.auto) { ptr.lx = x; ptr.ly = y; }
  ptr.x = x; ptr.y = y; ptr.has = true; ptr.auto = false; ptr.t = now();
}
function bindInput() {
  window.addEventListener('pointermove', (e) => { setPtr(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) setPtr(t.clientX, t.clientY); }, { passive: true });
  window.addEventListener('pointerdown', (e) => {
    setPtr(e.clientX, e.clientY);
    if (e.target.closest && e.target.closest('a,button,input,textarea')) return;
    burst = 1;
    if (trail.field) stamp(e.clientX, e.clientY, Math.min(vw, vh) * 0.22, 1);
  }, { passive: true });
  if ('DeviceOrientationEvent' in window && typeof window.DeviceOrientationEvent.requestPermission !== 'function') {
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null) return;
      tilt.tx = clamp(e.gamma / 32, -1, 1); tilt.ty = clamp(((e.beta || 0) - 50) / 32, -1, 1);
    }, { passive: true });
  }
  if ('DeviceMotionEvent' in window && typeof window.DeviceMotionEvent.requestPermission !== 'function') {
    let lastShake = 0;
    window.addEventListener('devicemotion', (e) => {
      const a = e.accelerationIncludingGravity; if (!a) return;
      const mag = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
      const t = now();
      if (Math.abs(mag - 9.8) > 13 && t - lastShake > 0.8) { lastShake = t; burst = 1.4; if (trail.field) stamp(vw / 2, vh / 2, Math.min(vw, vh) * 0.3, 1); }
    }, { passive: true });
  }
}

/* ---- main render */
let tPrev = 0;
function frame() {
  const t = now();
  const rawDt = t - (tPrev || t);
  const dt = clamp(rawDt, 0.001, 0.05);
  if (glRender && tPrev) adapt(rawDt);
  tPrev = t;
  uTime.value = t;

  const S = window.scrollY;
  const sv = (S - lastS) / dt;
  lastS = S;
  velS = lerp(velS, clamp(sv / 3200, -1, 1), 1 - Math.exp(-dt * 9));
  uVel.value = velS;

  /* covered by an opaque sheet? then the canvas has nothing to show */
  const covered = (S >= metrics.man + 2 && S + vh <= metrics.manB - 2) || (S >= metrics.nums + 2 && S + vh <= metrics.out - 2);
  glRender = !covered;

  /* idle pointer wanders so the liquid is alive without input */
  const idleFor = t - ptr.t;
  if (idleFor > (fine ? 3 : 0.5)) {
    ptr.auto = true; ptr.has = true;
    const ax = vw * (0.5 + 0.34 * Math.sin(t * 0.55)), ay = vh * (0.5 + 0.27 * Math.sin(t * 0.71 + 1.3));
    const k = 1 - Math.exp(-dt * 2.2);
    ptr.x = lerp(ptr.x || ax, ax, k); ptr.y = lerp(ptr.y || ay, ay, k);
  }
  ptr.nx = (ptr.x / vw - 0.5) * 2; ptr.ny = (ptr.y / vh - 0.5) * 2;
  tilt.x = lerp(tilt.x, tilt.tx, 1 - Math.exp(-dt * 4)); tilt.y = lerp(tilt.y, tilt.ty, 1 - Math.exp(-dt * 4));

  if (!glRender) { ptr.lx = ptr.x; ptr.ly = ptr.y; return; }

  stepTrail(dt, t);

  /* blob state */
  const tg = blobTarget(S);
  const u0 = blobMat.uniforms;
  const k = 1 - Math.exp(-dt * 4.5);
  cur.x = lerp(cur.x, tg.x, k); cur.y = lerp(cur.y, tg.y, k); cur.r = lerp(cur.r, tg.r, k);
  cur.amp = lerp(cur.amp, tg.amp, k); cur.hue = lerp(cur.hue, tg.hue, k); cur.orb = lerp(cur.orb, tg.orb, 1 - Math.exp(-dt * 3));
  cur.pt = lerp(cur.pt, tg.pt, 1 - Math.exp(-dt * 3.2)); cur.pix = lerp(cur.pix, tg.pix, 1 - Math.exp(-dt * 2.4));
  burst *= Math.exp(-dt * 2.8);
  const R = Math.min(cur.r * vh, vw * 0.36) * cur.intro;
  const bx = cur.x * vw + (ptr.nx * 16 + tilt.x * vw * 0.025);
  const by = cur.y * vh + (ptr.ny * 10 + tilt.y * vh * 0.02);
  blob.position.set(bx - vw / 2, -(by - vh / 2), 0);
  blob.scale.setScalar(Math.max(0.001, R));
  blob.visible = R > 1 && cur.pt < 0.985;
  u0.uGone.value = cur.pt;
  if (pts) {
    pts.visible = R > 1 && cur.pt > 0.015;
    pts.position.copy(blob.position);
    pts.scale.setScalar(Math.max(0.001, R));
    pts.rotation.y = t * 0.12 * (1 - cur.pix); pts.rotation.x = Math.sin(t * 0.21) * 0.25 * (1 - cur.pix);
    ptsMat.uniforms.uPix.value = cur.pix;
    ptsMat.uniforms.uShow.value = smooth(clamp(cur.pt * 1.25, 0, 1));
  }

  const mx = (ptr.x - bx) / Math.max(R, 1), my = -(ptr.y - by) / Math.max(R, 1);
  const prox = clamp(1 - Math.hypot(mx, my) / 2.4, 0, 1);
  cur.bulge = lerp(cur.bulge, ptr.auto ? 0.1 : prox * 0.5, 1 - Math.exp(-dt * 6));
  const u = blobMat.uniforms;
  u.uAmp.value = cur.amp * 0.42;
  u.uBulge.value = cur.bulge;
  u.uSpike.value = burst + Math.abs(velS) * 0.6;
  u.uMouse.value.set(mx, my);
  u.uHue.value = cur.hue + t * 0.01;
  u.uSplit.value = 0.012 + Math.abs(velS) * 0.05 + burst * 0.04;

  /* poster orbit */
  const showOrbit = cur.orb > 0.02 && R > 1;
  orbit.visible = showOrbit;
  if (showOrbit) {
    orbit.position.copy(blob.position);
    orbit.rotation.x = ptr.ny * -0.12 + tilt.y * 0.2; orbit.rotation.z = ptr.nx * 0.08 + tilt.x * 0.15;
    const m = mobileMQ.matches;
    const rho = R * (m ? 1.7 : 1.85) * cur.orb, size = R * (m ? 0.62 : 0.8) * cur.orb;
    const spin = t * 0.38 + velS * 0.9;
    stickers.forEach((s) => {
      const a = s.a + spin;
      const lap = Math.floor((a + Math.PI / 2) / (Math.PI * 2));
      if (s.lap !== lap || !s.mat.map) { s.lap = lap; nextTex(s); }
      s.holder.position.set(Math.cos(a) * rho, Math.sin(a * 1.7 + s.wob) * R * 0.22, Math.sin(a) * rho);
      s.holder.rotation.set(0.1 * Math.sin(a + s.wob), Math.PI / 2 - a, 0.06 * Math.cos(a * 2));
      s.holder.scale.setScalar(Math.max(0.001, size));
    });
  }

  /* text planes follow their DOM boxes */
  planes.forEach((p) => {
    const r = p.el.getBoundingClientRect();
    const on = r.bottom > -20 && r.top < vh + 20 && r.width > 4;
    p.mesh.visible = on;
    if (!on) return;
    p.mesh.position.set(r.left + r.width / 2 - vw / 2, -(r.top + r.height / 2 - vh / 2), 0);
    p.mesh.scale.set(r.width, r.height, 1);
  });

  try { renderer.render(scene, camera); } catch (err) { glFail(err); return; }
  dbg.frames++;
}

function glFail(err) {
  console.warn('About page: WebGL render failed, showing the plain version.', err);
  gsap.ticker.remove(frame);
  root.classList.remove('gl-on'); root.classList.add('nogl'); dbg.gl = false;
}

function introGL() {
  const hero = planes.find((p) => p.el.id === 'lq-hero');
  const out = planes.find((p) => p.el.id === 'lq-out');
  const lineIn = (p, delay) => {
    if (!p) return;
    const v = p.mat.uniforms.uLn.value;
    ['x', 'y', 'z', 'w'].forEach((key, i) => {
      if (i < p.n) gsap.to(v, { [key]: 1, duration: 1.5, ease: 'power4.out', delay: delay + i * 0.11 });
    });
  };
  lineIn(hero, 0.15);
  gsap.to(cur, { intro: 1, duration: 2.2, ease: 'elastic.out(1,0.55)', delay: 0.5 });
  if (out) {
    ScrollTrigger.create({ trigger: '#outro', start: 'top 72%', once: true, onEnter: () => lineIn(out, 0) });
  }
}

/* =========================================================================
   Page choreography
   ========================================================================= */
function setupScroll() {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (!reduce && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.14, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
}

function setupSections() {
  const nav = $('.nav'), navH = 64;
  let navHidden = false;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      if (menuOpen) return;
      const hide = self.direction === 1 && self.scroll() > 260;
      if (hide !== navHidden) { navHidden = hide; gsap.to(nav, { yPercent: hide ? -110 : 0, duration: 0.5, ease: 'power3.out' }); }
    }
  });
  ['.a-man', '.a-lens'].forEach((sel) => {
    const el = $(sel);
    if (el) ScrollTrigger.create({ trigger: el, start: 'top ' + navH / 2 + 'px', end: 'bottom ' + navH / 2 + 'px', onToggle: (s) => nav.classList.toggle('on-light', s.isActive) });
  });

  /* hero lede */
  gsap.from('.a-hero .a-lede', { opacity: 0, y: 26, duration: 1.2, ease: 'power3.out', delay: 1.0 });

  /* manifesto: words wake up as you read, and lean toward the cursor */
  const big = $('#man-big');
  const words = splitWords(big);
  gsap.to(words, { opacity: 1, ease: 'none', stagger: 0.5, duration: 1, scrollTrigger: { trigger: big, start: 'top 84%', end: 'bottom 48%', scrub: true } });
  gsap.from('.man-small', { opacity: 0, y: 40, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.man-small', start: 'top 92%', once: true } });
  if (fine) {
    const sec = $('.a-man');
    let tick = 0, lastE = null;
    const lean = () => {
      tick = 0;
      if (!lastE) return;
      words.forEach((w) => {
        const r = w.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const dx = lastE.clientX - (r.left + r.width / 2), dy = lastE.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy), f = clamp(1 - d / 260, 0, 1);
        gsap.to(w, { skewX: -clamp(dx / 40, -1, 1) * f * 14, scale: 1 + f * 0.12, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
      });
    };
    sec.addEventListener('pointermove', (e) => { lastE = e; if (!tick) tick = requestAnimationFrame(lean); }, { passive: true });
    sec.addEventListener('pointerleave', () => { lastE = null; gsap.to(words, { skewX: 0, scale: 1, duration: 0.8, ease: 'elastic.out(1,0.5)', overwrite: 'auto' }); });
  }

  /* story: four chapters inside one pinned stage */
  const chaps = $$('.chap');
  chaps.forEach((ch) => {
    const t = $('.chap-t', ch);
    const parts = t.innerHTML.split(/<br\s*\/?>/i).map((s) => s.trim());
    const label = parts.reduce((acc, l, i) => (i === 0 ? l : acc + (acc.slice(-1) === '-' ? '' : ' ') + l), '').replace(/-(?=\S)/g, (m) => m);
    t.setAttribute('aria-label', label.replace(/-/g, ''));
    t.innerHTML = parts.map((l) => '<span class="ln"><span class="lni">' + l + '</span></span>').join('');
    $$('.ln', t).forEach((n) => n.setAttribute('aria-hidden', 'true'));
  });
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#story', start: 'top top', end: 'bottom bottom', scrub: 0.7 } });
  chaps.forEach((ch, i) => {
    const lines = $$('.lni', ch), body = [$('.chap-n', ch), $('.chap-p', ch)];
    const first = i === 0;
    tl.fromTo(ch, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04, immediateRender: first }, i)
      .fromTo(lines, { yPercent: 118 }, { yPercent: 0, duration: 0.26, stagger: 0.04, ease: 'power3.out', immediateRender: first }, i)
      .fromTo(body, { y: 38, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.22, stagger: 0.05, ease: 'power2.out', immediateRender: first }, i + 0.1);
    if (i < chaps.length - 1) {
      tl.to(lines, { yPercent: -118, duration: 0.2, stagger: 0.03, ease: 'power2.in' }, i + 0.78)
        .to(body, { y: -34, autoAlpha: 0, duration: 0.16 }, i + 0.8)
        .to(ch, { autoAlpha: 0, duration: 0.02 }, i + 0.98);
    }
  });
  /* giant outlined numerals drift through each chapter; the rail and labels follow along */
  const nums = $$('.chap-num');
  chaps.forEach((ch, i) => {
    const nm = $('.chap-num', ch); if (!nm) return;
    const dir = ch.classList.contains('r') ? -1 : 1;
    tl.fromTo(nm, { xPercent: 12 * dir, scale: 0.9 }, { xPercent: -10 * dir, scale: 1.06, duration: 1, ease: 'none', immediateRender: i === 0 }, i);
  });
  const dots = $$('.rail i'), labels = chaps.map((c) => $('.chap-n', c));
  let railI = -1;
  ScrollTrigger.create({
    trigger: '#story', start: 'top top', end: 'bottom bottom',
    onUpdate: (self) => {
      const idx = clamp(Math.floor(self.progress * chaps.length + 0.04), 0, chaps.length - 1);
      if (idx !== railI) {
        railI = idx;
        dots.forEach((d, k) => d.classList.toggle('on', k === idx));
        if (window.__fx && labels[idx]) window.__fx.scramble(labels[idx], 0.6);
      }
    }
  });
  const titles = $$('.chap-t');
  gsap.ticker.add(() => {
    const sk = (!fine || mobileMQ.matches) ? 0 : clamp(velS * -2.2, -2.2, 2.2);
    if (Math.abs(sk) > 0.02 || titles.__sk) { gsap.set(titles, { skewY: sk }); titles.__sk = Math.abs(sk) > 0.02; }
  });

  /* numbers: slot-machine reels, a red bar draws in, then they tilt in 3D toward the cursor */
  $$('.num').forEach((n, i) => {
    const v = $('.num-v', n), to = String(n.getAttribute('data-to')), plus = n.getAttribute('data-plus') ? '+' : '';
    const final = to + plus;
    v.setAttribute('aria-label', final);
    v.innerHTML = '';
    const strips = [];
    final.split('').forEach((ch) => {
      if (/\d/.test(ch)) {
        const box = document.createElement('span'); box.className = 'dg'; box.setAttribute('aria-hidden', 'true');
        const st = document.createElement('span'); st.className = 'dg-s';
        let html = '';
        for (let r = 0; r < 3; r++) for (let d = 0; d < 10; d++) html += '<s>' + d + '</s>';
        st.innerHTML = html;
        box.appendChild(st); v.appendChild(box);
        strips.push({ st, d: parseInt(ch, 10) });
      } else {
        const sp = document.createElement('span'); sp.setAttribute('aria-hidden', 'true'); sp.textContent = ch; v.appendChild(sp);
      }
    });
    gsap.set(strips.map((x) => x.st), { yPercent: 0 });
    ScrollTrigger.create({
      trigger: n, start: 'top 88%', once: true,
      onEnter: () => {
        gsap.from(n, { y: 70, rotationX: -28, transformPerspective: 900, opacity: 0, duration: 1.2, ease: 'power3.out', delay: i * 0.1 });
        gsap.to(n, { '--bar': 1, duration: 1.5, ease: 'power3.inOut', delay: 0.2 + i * 0.1 });
        strips.forEach((x, k) => {
          /* land on the digit in the last third of the strip so every reel spins at least twice */
          const endIdx = 20 + x.d;
          gsap.fromTo(x.st, { yPercent: 0 }, { yPercent: -(endIdx / 30) * 100, duration: 2.1 + k * 0.35 + i * 0.15, ease: 'power4.out', delay: i * 0.1 });
        });
      }
    });
  });
  if (fine) {
    const sec = $('.a-nums');
    const cards = $$('.num');
    gsap.set(cards, { transformPerspective: 900 });
    sec.addEventListener('pointermove', (e) => {
      cards.forEach((c) => {
        const r = c.getBoundingClientRect();
        const px = clamp((e.clientX - (r.left + r.width / 2)) / r.width, -1, 1), py = clamp((e.clientY - (r.top + r.height / 2)) / (r.height + 160), -1, 1);
        gsap.to(c, { rotationY: px * 14, rotationX: -py * 10, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
      });
    }, { passive: true });
    sec.addEventListener('pointerleave', () => gsap.to(cards, { rotationX: 0, rotationY: 0, duration: 1, ease: 'elastic.out(1,0.5)', overwrite: 'auto' }));
  }

  /* pointer depth on the story, spinning badge on the outro */
  const badge = $('.badge');
  let bRot = 0, bLast = now(), bS = window.scrollY, badgeVisible = false, pdX = 0, pdY = 0;
  if (badge && 'IntersectionObserver' in window) new IntersectionObserver((es) => { badgeVisible = es[0].isIntersecting; }).observe(badge); else badgeVisible = true;
  gsap.ticker.add(() => {
    const t = now(), dt = Math.min(0.05, t - bLast); bLast = t;
    const sNow = window.scrollY, sv = (sNow - bS) / Math.max(dt, 0.001); bS = sNow;
    if (badge && badgeVisible) {
      bRot += dt * (18 + clamp(sv, -3000, 3000) * 0.12);
      badge.style.transform = 'rotate(' + bRot.toFixed(1) + 'deg)';
    }
    if (fine && dbg.gl && storyVisible) {
      const nx = Math.round(ptr.nx * -22 * 4) / 4, ny = Math.round(ptr.ny * -14 * 4) / 4;
      if (nx !== pdX || ny !== pdY) {
        pdX = nx; pdY = ny;
        gsap.set(nums, { x: nx, y: ny });
        gsap.set(titles, { x: Math.round(ptr.nx * 12 * 4) / 4 });
      }
    }
  });
  let storyVisible = false;
  ScrollTrigger.create({ trigger: '#story', start: 'top bottom', end: 'bottom top', onToggle: (s) => { storyVisible = s.isActive; } });

  setupLens();
  setupDisc();
}

function setupLens() {
  const wrap = $('#lens-wrap'), hint = $('#lens-hint'), sec = $('#lens');
  if (!wrap) return;
  if (!fine) hint.textContent = 'Touch the screen. I translate.';
  const base = $$('.lens-list.base li', wrap), top = $$('.lens-list.top li', wrap);
  const equalize = () => {
    base.forEach((b, i) => { b.style.height = ''; if (top[i]) top[i].style.height = ''; });
    base.forEach((b, i) => {
      const h = Math.max(b.offsetHeight, top[i] ? top[i].offsetHeight : 0);
      b.style.height = h + 'px'; if (top[i]) top[i].style.height = h + 'px';
    });
  };
  equalize();
  window.addEventListener('resize', equalize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(equalize);

  let lx = 0, ly = 0, lr = 0, tx = 0, ty = 0, tr = 0, inside = false, touched = false, lastIn = 0, ready = false;
  const radius = () => (mobileMQ.matches ? 120 : 190);
  const rect = () => wrap.getBoundingClientRect();
  const aim = (cx, cy) => { const r = rect(); tx = cx - r.left; ty = cy - r.top; tr = radius(); inside = true; lastIn = now(); if (!ready) { lx = tx; ly = ty; ready = true; } };
  sec.addEventListener('pointermove', (e) => { touched = true; aim(e.clientX, e.clientY); }, { passive: true });
  sec.addEventListener('pointerdown', (e) => { touched = true; aim(e.clientX, e.clientY); tr = radius() * 1.3; }, { passive: true });
  sec.addEventListener('pointerleave', () => { inside = false; tr = 0; });
  sec.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') { inside = false; setTimeout(() => { if (!inside) tr = 0; }, 900); } });
  let visible = false;
  ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: (s) => { visible = s.isActive; } });
  gsap.ticker.add(() => {
    if (!visible) return;
    const t = now();
    if (!inside && (!touched || t - lastIn > 3.2)) {
      const r = rect();
      tx = r.width * (0.5 + 0.36 * Math.sin(t * 0.9)); ty = r.height * (0.5 + 0.34 * Math.sin(t * 0.63 + 1));
      tr = radius() * 0.8;
      if (!ready) { lx = tx; ly = ty; ready = true; }
    }
    const k = 0.14;
    lx += (tx - lx) * k; ly += (ty - ly) * k; lr += (tr - lr) * 0.12;
    wrap.style.setProperty('--mx', lx.toFixed(1) + 'px');
    wrap.style.setProperty('--my', ly.toFixed(1) + 'px');
    wrap.style.setProperty('--r', Math.max(0, lr).toFixed(1) + 'px');
  });
}

function setupDisc() {
  const rows = $$('.disc li');
  rows.forEach((li, i) => {
    gsap.from(li, { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', delay: 0.05 * i, scrollTrigger: { trigger: li, start: 'top 94%', once: true }, clearProps: 'transform,opacity' });
  });
  if (!fine) return;
  const fl = $('.floater'), fi = $('.fl-img');
  let fx = 0, fy = 0, tx = 0, ty = 0, on = false, started = false;
  const bad = new Set(), warmed = new Set();
  const warm = (src) => { if (warmed.has(src)) return; warmed.add(src); const im = new Image(); im.onerror = () => bad.add(src); im.src = src; };
  rows.forEach((li) => {
    const list = (li.getAttribute('data-img') || '').split(/\s+/).filter(Boolean);
    let idx = Math.floor(Math.random() * list.length);
    warm(list[idx % list.length]);
    li.addEventListener('mouseenter', () => {
      if (window.__fx) window.__fx.scramble($('.d-n', li), 0.45);
      let s = null;
      for (let k = 0; k < list.length; k++) { const c = list[idx % list.length]; idx++; if (!bad.has(c)) { s = c; break; } }
      warm(list[idx % list.length]);
      if (!s) return;
      fi.style.backgroundImage = 'url("' + s + '")';
      on = true;
      gsap.to(fl, { opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
      gsap.fromTo(fi, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.6, ease: 'power4.out' });
    });
    li.addEventListener('mouseleave', () => { on = false; gsap.to(fl, { opacity: 0, scale: 0.7, duration: 0.35, ease: 'power3.in', overwrite: 'auto' }); });
  });
  gsap.set(fl, { scale: 0.7 });
  window.addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; if (!started) { fx = tx; fy = ty; started = true; } }, { passive: true });
  gsap.ticker.add(() => {
    if (!started) return;
    const px = fx;
    fx += (tx - fx) * 0.14; fy += (ty - fy) * 0.14;
    const rot = clamp((fx - px) * 1.4, -16, 16);
    gsap.set(fl, { x: fx + 70, y: fy, rotation: on ? rot : 0 });
  });
}

/* ---------------------------------------------------------------- boot */
async function boot() {
  const calm = reduce || !hasGsap;
  if (calm) root.classList.add('calm'); else root.classList.add('anim');
  if (hasGsap) setupScroll();

  let gl = false;
  if (!calm) {
    try {
      if (document.fonts && document.fonts.load) {
        await Promise.race([document.fonts.load('850 100px Archivo'), new Promise((r) => setTimeout(r, 2500))]);
      }
      gl = initGL();
    } catch (err) {
      console.warn('About page: WebGL unavailable, showing the plain version.', err);
      gl = false;
    }
  }
  if (gl) { root.classList.add('gl-on'); bindInput(); } else { root.classList.add('nogl'); }

  if (hasGsap && !calm) setupSections();
  if (calm) {
    $$('.num').forEach((n) => { $('.num-v', n).textContent = n.getAttribute('data-to') + (n.getAttribute('data-plus') ? '+' : ''); });
    const hint = $('#lens-hint'); if (hint) hint.textContent = 'What they say, and what I hear.';
  }

  if (gl) {
    gsap.ticker.add(frame);
    let rt = 0;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(false); ScrollTrigger.refresh(); }, 140); });
    if (window.ResizeObserver) new ResizeObserver(() => { measurePage(); }).observe(document.body);
  }
  window.addEventListener('load', () => { if (gl) layout(true); if (hasGsap) ScrollTrigger.refresh(); });
  if (hasGsap) ScrollTrigger.refresh();

  arrive();
  if (gl) introGL();
}
boot();
