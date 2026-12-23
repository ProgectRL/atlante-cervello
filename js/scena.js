// Palco 3D condiviso: renderer, luci, comandi, evidenziazione, piani di taglio.
import * as THREE from 'three';
import { OrbitControls } from '../vendor/three/controls/OrbitControls.js';
import { GLTFLoader } from '../vendor/three/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/three/libs/meshopt_decoder.module.js';
export { THREE };

export const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

const scaricati = new Map();
/** Scarica un GLB una sola volta, riferendo i byte ricevuti. */
export function scarica(url, avanza = () => {}) {
  if (!scaricati.has(url)) {
    const p = (async () => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${url}: ${r.status}`);
      const pezzi = []; let n = 0;
      for (const l = r.body.getReader(); ;) {
        const { done, value } = await l.read();
        if (done) break;
        pezzi.push(value); n += value.length; avanza(n);
      }
      const dati = await new Blob(pezzi).arrayBuffer();
      const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
      return loader.parseAsync(dati, '');
    })();
    p.catch(() => scaricati.delete(url));
    scaricati.set(url, p);
  }
  return scaricati.get(url);
}

/** Materiale "da modello in cera": occlusione nei solchi, tagli pieni, bordo luminoso. */
export function materiale(colore, { opacita = 1, ruvido = .58 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color: colore, roughness: ruvido, metalness: 0, clearcoat: .22, clearcoatRoughness: .5,
    side: THREE.DoubleSide, transparent: opacita < 1, opacity: opacita, depthWrite: opacita > .6,
  });
  m.userData.u = { uOmbra: { value: 1 }, uLuce: { value: 0 }, uFant: { value: 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n#ifdef HA_AO\nattribute vec4 ao;\n#endif\nvarying float vAo;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef HA_AO\nvAo = ao.x;\n#else\nvAo = 1.;\n#endif');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vAo; uniform float uOmbra; uniform float uLuce; uniform float uFant;')
      .replace('#include <opaque_fragment>', `
        float o = mix(1., mix(.2, 1.12, pow(vAo, .8)), uOmbra);
        vec3 tinta = mix(vec3(.62,.27,.24), vec3(1.), clamp(o,0.,1.));
        outgoingLight *= o * mix(vec3(1.), tinta, uOmbra*.55);
        float bordo = pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.5);
        outgoingLight += uLuce * (vec3(1.,.82,.25) * (.16 + bordo * .75));
        #ifdef DOUBLE_SIDED
        if (!gl_FrontFacing) outgoingLight = diffuse * .82 + uLuce * vec3(.25,.2,.03);
        #endif
        if (uFant > 0.) diffuseColor.a *= .35 + 3.4 * bordo;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'cera' + (m.defines?.HA_AO ? 1 : 0);
  return m;
}
/** Faccia piena del taglio: disegna le facce interne, leggermente avanzate in profondità
 *  per vincere sulle strutture confinanti che toccano la stessa superficie. */
export function tappo(colore) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(colore).multiplyScalar(.86), side: THREE.BackSide, toneMapped: false });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 avanti = projectionMatrix * (mvPosition + vec4(0., 0., .035, 0.));
      gl_Position.z = avanti.z / avanti.w * gl_Position.w;`);
  };
  return m;
}
export function conAO(geo, mat) {
  if (geo.attributes.color) { geo.setAttribute('ao', geo.attributes.color); geo.deleteAttribute('color'); }
  if (geo.attributes.ao) mat.defines = { ...mat.defines, HA_AO: 1 };
}

export class Scena {
  constructor(el, { fov = 32, pos = [3, .6, 2.6], min = 1.2, max = 9 } = {}) {
    this.el = el;
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
    r.localClippingEnabled = true;
    r.domElement.style.touchAction = 'none';
    el.append(r.domElement);
    this.s = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(fov, 1, .02, 60);
    this.cam.position.set(...pos);
    this.s.add(new THREE.HemisphereLight('#fff6ee', '#27545a', 1.5));
    const chiave = new THREE.DirectionalLight('#fff1e2', 2.7); chiave.position.set(1.6, 2.4, 2.2);
    const taglio = new THREE.DirectionalLight('#9fdfe2', 1.3); taglio.position.set(-2.4, .6, -2);
    const lume = new THREE.Group(); lume.add(chiave, taglio); this.cam.add(lume); this.s.add(this.cam);
    const c = this.c = new OrbitControls(this.cam, r.domElement);
    c.enableDamping = !calmo; c.dampingFactor = .08; c.minDistance = min; c.maxDistance = max; c.rotateSpeed = .85;
    c.addEventListener('change', () => this.chiedi());
    this.compiti = new Set(); this.sporco = true; this.attiva = false;
    this.ro = new ResizeObserver(() => this.misura()); this.ro.observe(el); this.misura();
    this.raggio = new THREE.Raycaster();
    this.giro = this.giro.bind(this);
  }
  misura() {
    const { clientWidth: w, clientHeight: h } = this.el;
    if (!w || !h) return;
    this.r.setSize(w, h, false); this.cam.aspect = w / h;
    this.cam.fov = w / h < 1 ? Math.min(58, 32 / Math.max(.52, w / h)) : 32;
    this.cam.updateProjectionMatrix(); this.sporco = true; if (this.attiva) this.disegna();
  }
  chiedi() { this.sporco = true; }
  accendi(si) { if (si === this.attiva) return; this.attiva = si; if (si) { this.t = performance.now(); requestAnimationFrame(this.giro); this.misura(); } }
  giro(t) {
    if (!this.attiva) return;
    requestAnimationFrame(this.giro);
    const dt = Math.min(.05, (t - this.t) / 1000); this.t = t;
    for (const f of this.compiti) if (f(dt, t / 1000) !== false) this.sporco = true;
    this.c.update();
    if (this.sporco) this.disegna();
  }
  disegna() { this.sporco = false; this.r.render(this.s, this.cam); this.dopo?.(); }
  /** Porta la camera in una posizione, con dolcezza. */
  vai(pos, mira = [0, 0, 0], sec = .9) {
    const p0 = this.cam.position.clone(), m0 = this.c.target.clone();
    const p1 = new THREE.Vector3(...pos), m1 = new THREE.Vector3(...mira);
    this.compiti.delete(this._v);
    if (calmo || !sec || !this.attiva) { this.cam.position.copy(p1); this.c.target.copy(m1); this.c.update(); this.sporco = true; return; }
    // interpolazione sferica attorno al bersaglio, così la camera non attraversa il modello
    const a = new THREE.Spherical().setFromVector3(p0.clone().sub(m0)), b = new THREE.Spherical().setFromVector3(p1.clone().sub(m1));
    let d = b.theta - a.theta; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
    let t = 0;
    this._v = dt => {
      t = Math.min(1, t + dt / sec); const e = t * t * (3 - 2 * t);
      this.c.target.lerpVectors(m0, m1, e);
      this.cam.position.setFromSphericalCoords(a.radius + (b.radius - a.radius) * e, Math.max(.01, a.phi + (b.phi - a.phi) * e), a.theta + d * e).add(this.c.target);
      if (t === 1) this.compiti.delete(this._v);
    };
    this.compiti.add(this._v);
  }
  colpisci(ev, oggetti) {
    const b = this.r.domElement.getBoundingClientRect();
    this.raggio.setFromCamera(new THREE.Vector2((ev.clientX - b.left) / b.width * 2 - 1, -(ev.clientY - b.top) / b.height * 2 + 1), this.cam);
    const piani = this.r.clippingPlanes;
    return this.raggio.intersectObjects(oggetti, false).find(h => (h.object.material.opacity ?? 1) > .3 && piani.every(p => p.distanceToPoint(h.point) > 0));
  }
}
