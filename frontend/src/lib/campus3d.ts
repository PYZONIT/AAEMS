import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import gsap from "gsap";

/**
 * A real-time 3D model of the AAEMS school building at dusk, for the campus explorer.
 *
 * The school has not supplied a 3D model or building plans, so the model is drawn from
 * its aerial photograph: the long range with open corridors, the central tower, the
 * entrance portico, the east end, the lawns, the flagged approach and the fields behind.
 * The room layout shown when a level is opened is illustrative.
 *
 * It can be dragged to rotate; hovering a storey lights it; choosing a level lifts the
 * storeys above it away and looks down into that floor.
 */
export type Target = { kind: "overview" } | { kind: "level"; level: number } | { kind: "grounds" } | { kind: "wide" };
export type Pick = { kind: "level"; level: number } | { kind: "grounds" } | null;
export type Anchor = { id: string; x: number; y: number; visible: boolean };
export type RoomKind = "class" | "library" | "lab";

const H = 3.9; // storey height
export const ROOM_COLORS: Record<RoomKind, string> = { class: "#9bbfa6", library: "#d8c394", lab: "#7fb6c9" };

const C = {
  wall: 0xe9e1cf,
  band: 0xb9b2a2,
  frame: 0xd9c9a3,
  cap: 0xcdb277,
  slab: 0xcfc7b4,
  floor: 0x15261f,
  glassOff: 0x16262a,
  lawn: 0x0e2c1f,
  lawnLit: 0x153a29,
  field: 0x0b2419,
  fieldAlt: 0x0f2d20,
  path: 0x6f7565,
  tree: 0x1c4a33,
  treeLit: 0x2a5f42,
  trunk: 0x4d4034,
  gold: 0xf1dfae,
};

/** The building's parts, west to east. */
const PARTS: { x: number; z: number; w: number; d: number; n: number; kind: "wing" | "tower" | "end" | "annexe" }[] = [
  { x: -66, z: 3, w: 24, d: 15, n: 1, kind: "annexe" },
  { x: -31, z: 0, w: 44, d: 13, n: 2, kind: "wing" },
  { x: -2, z: 1.5, w: 13, d: 17, n: 3, kind: "tower" },
  { x: 26, z: 2, w: 42, d: 14, n: 3, kind: "wing" },
  { x: 53, z: 5, w: 12, d: 20, n: 3, kind: "end" },
];

type Bag = Map<string, THREE.BufferGeometry[]>;
type Level = { group: THREE.Group; mats: THREE.Material[]; roofs: THREE.Material[]; outline: THREE.LineSegments; tiles: THREE.MeshBasicMaterial[]; lift: number; fade: number; glow: number; plan: number };

export class Campus3D {
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 1, 1200);
  private target = new THREE.Vector3(4, 7, 4);
  private orbit = { azimuth: 0, polar: 1, radius: 100 };
  private drag = { on: false, moved: 0, x: 0, y: 0, dAz: 0, dPol: 0 };
  private levels: Level[] = [];
  private hits: THREE.Mesh[] = [];
  private flags: THREE.Mesh[] = [];
  private ring!: THREE.Mesh;
  private clouds: THREE.Sprite[] = [];
  private anchors: { id: string; point: THREE.Vector3 }[] = [];
  private frame = 0;
  private running = false;
  private disposed = false;
  private state = { ring: 0, shift: -1, sway: 1 };
  private hovered: Pick = null;
  private began = performance.now();
  private observer: ResizeObserver;
  private visibility: IntersectionObserver;
  private cleanup: (() => void)[] = [];
  private raycaster = new THREE.Raycaster();
  private lite: boolean;
  view: Target = { kind: "overview" };

  constructor(
    private host: HTMLElement,
    private events: { anchors: (anchors: Anchor[]) => void; hover: (pick: Pick) => void; pick: (pick: Exclude<Pick, null>) => void },
  ) {
    this.lite = window.matchMedia("(pointer: coarse)").matches;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.lite ? 1.5 : 2));
    this.renderer.shadowMap.enabled = !this.lite;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.domElement.className = "explorer__canvas";
    this.renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(this.renderer.domElement);

    this.sky();
    this.light();
    this.ground();
    this.building();
    this.makeClouds();
    this.setOrbitFrom(new THREE.Vector3(...this.viewFor(this.view).pos));

    if (!this.lite) {
      // A soft bloom makes the lit windows and lamps glow
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.3, 0.55, 0.9));
      this.composer.addPass(new OutputPass());
    }

    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host);
    this.resize();
    this.visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? this.start() : this.stop()), { threshold: 0.05 });
    this.visibility.observe(host);
    this.bindPointer();
  }

  /* ---- Scene ------------------------------------------------------------------ */
  private sky() {
    const canvas = document.createElement("canvas");
    canvas.width = 4;
    canvas.height = 512;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#04150f");
    g.addColorStop(0.4, "#0b2a1f");
    g.addColorStop(0.5, "#1d4a3a");
    g.addColorStop(0.56, "#8a8258");
    g.addColorStop(0.6, "#d2ab6c");
    g.addColorStop(0.66, "#143427");
    g.addColorStop(1, "#0b2a1f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 4, 512);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), new THREE.MeshBasicMaterial({ map: texture, side: THREE.BackSide, fog: false, depthWrite: false }));
    this.scene.add(dome);
    this.scene.fog = new THREE.Fog(0x153a2c, 170, 520);
  }

  private light() {
    this.scene.add(new THREE.HemisphereLight(0x8fb7a6, 0x0a1f17, 0.75));
    const sun = new THREE.DirectionalLight(0xffb774, 2.1); // low evening sun from the west
    sun.position.set(-120, 46, 70);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const cam = sun.shadow.camera;
    cam.left = -120; cam.right = 120; cam.top = 90; cam.bottom = -90; cam.near = 10; cam.far = 380;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);
    const fill = new THREE.DirectionalLight(0x7fb0c4, 0.5);
    fill.position.set(90, 60, 80);
    this.scene.add(fill);
  }

  private std(color: number, extra: THREE.MeshStandardMaterialParameters = {}) {
    return new THREE.MeshStandardMaterial({ color, roughness: 0.86, metalness: 0, ...extra });
  }

  private flat(w: number, d: number, material: THREE.Material, x: number, y: number, z: number, rotation = 0) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = rotation;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    return mesh;
  }

  private ground() {
    const lawn = new THREE.Mesh(new THREE.CircleGeometry(520, 72), this.std(C.lawn, { roughness: 1 }));
    lawn.rotation.x = -Math.PI / 2;
    lawn.receiveShadow = true;
    this.scene.add(lawn);
    const front = this.flat(170, 66, this.std(C.lawnLit, { roughness: 1 }), 0, 0.03, 48);
    front.userData.pick = { kind: "grounds" };
    this.hits.push(front);

    // Crop rows in the fields behind the school
    const rows: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 34; i += 1) {
      const row = new THREE.BoxGeometry(420, 0.5, 2.1);
      row.translate(0, 0.25, -30 - i * 4.4);
      rows.push(row);
    }
    const crops = new THREE.Mesh(mergeGeometries(rows), this.std(C.fieldAlt, { roughness: 1 }));
    crops.receiveShadow = true;
    this.scene.add(crops);
    this.flat(420, 160, this.std(C.field, { roughness: 1 }), 0, 0.02, -105);

    // The paved approach across the lawn, and the walks in front of the building
    const paving = this.std(C.path, { roughness: 0.95 });
    this.flat(9, 64, paving, 26, 0.07, 46);
    this.flat(150, 5.5, paving, -8, 0.07, 13);
    this.flat(118, 5, paving, -32, 0.07, 36, 0.2);

    // Flags along the approach, as in the photograph
    const flagColors = [0x3b8fd0, 0xd04b3b, 0xe3c341, 0x3fa56b, 0xf1ead8];
    const poles: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 8; i += 1) {
      for (const side of [-1, 1]) {
        const x = 26 + side * 6.4;
        const z = 22 + i * 7;
        const pole = new THREE.CylinderGeometry(0.07, 0.07, 5.2, 5);
        pole.translate(x, 2.6, z);
        poles.push(pole);
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1), new THREE.MeshStandardMaterial({ color: flagColors[(i + (side > 0 ? 2 : 0)) % flagColors.length], side: THREE.DoubleSide, roughness: 0.8 }));
        flag.position.set(x + 0.9, 4.6, z);
        flag.userData.wave = i * 0.7 + side;
        this.flags.push(flag);
        this.scene.add(flag);
      }
    }
    const poleMesh = new THREE.Mesh(mergeGeometries(poles), this.std(0xd9d9d9, { roughness: 0.5, metalness: 0.4 }));
    poleMesh.castShadow = true;
    this.scene.add(poleMesh);

    // Lamps along the front walk
    const glow = this.glowTexture();
    for (let i = 0; i < 9; i += 1) {
      const x = -70 + i * 16;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 3.4, 6), this.std(0x2a2a2a));
      post.position.set(x, 1.7, 17);
      this.scene.add(post);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe2a8 }));
      bulb.position.set(x, 3.5, 17);
      this.scene.add(bulb);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffcf8a, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
      halo.scale.set(9, 9, 1);
      halo.position.copy(bulb.position);
      this.scene.add(halo);
      const pool = this.flat(12, 12, new THREE.MeshBasicMaterial({ map: glow, color: 0xffc270, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending }), x, 0.1, 17);
      pool.receiveShadow = false;
    }

    // Trees: frangipani along the approach, taller trees along the walks and the field edge
    const spots: [number, number, number][] = [];
    for (let i = 0; i < 7; i += 1) spots.push([17, 30 + i * 8.5, 0.62], [35, 30 + i * 8.5, 0.62]);
    for (let i = 0; i < 9; i += 1) spots.push([-96 + i * 13, 44 + i * 2.6, 0.8]);
    for (let i = 0; i < 18; i += 1) spots.push([-170 + i * 20, -24 - (i % 3) * 4, 1.5]);
    const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.5, 3), this.std(C.tree, { roughness: 1 }), spots.length);
    const tops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.6, 3), this.std(C.treeLit, { roughness: 1 }), spots.length);
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.34, 2.6, 6), this.std(C.trunk), spots.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    spots.forEach(([x, z, s], i) => {
      const k = s * (0.85 + ((i * 37) % 10) / 30);
      q.setFromEuler(new THREE.Euler(0, i * 1.7, 0));
      m.compose(new THREE.Vector3(x, 3.7 * k, z), q, new THREE.Vector3(k, k * 0.92, k));
      crowns.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(x - 0.9 * k, 4.9 * k, z + 0.5 * k), q, new THREE.Vector3(k, k, k));
      tops.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(x, 1.3 * k, z), q, new THREE.Vector3(k, k, k));
      trunks.setMatrixAt(i, m);
    });
    crowns.castShadow = tops.castShadow = trunks.castShadow = true;
    this.scene.add(crowns, tops, trunks);

    const wash = this.flat(230, 120, new THREE.MeshBasicMaterial({ map: glow, color: 0xd9b877, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending }), -8, 0.09, 8);
    wash.receiveShadow = false;

    // A ring on the lawn that lights when the grounds are chosen
    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(22, 23, 96),
      new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
    );
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.set(-22, 0.14, 52);
    this.scene.add(this.ring);
  }

  private glowTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
  }

  /** Adds a box to a bag of geometries keyed by material, to be merged into one mesh per material. */
  private put(bag: Bag, key: string, w: number, h: number, d: number, x: number, y: number, z: number) {
    const geometry = new THREE.BoxGeometry(w, h, d);
    geometry.translate(x, y, z);
    const list = bag.get(key);
    if (list) list.push(geometry);
    else bag.set(key, [geometry]);
  }

  /** Which kind of room an illustrative bay is. */
  private roomOf(level: number, part: number, bay: number): RoomKind {
    if (level === 0 && part === 3) return bay < 3 ? "library" : bay < 5 ? "lab" : "class";
    return "class";
  }

  private tile(group: THREE.Group, tiles: THREE.MeshBasicMaterial[], kind: RoomKind, w: number, d: number, x: number, z: number) {
    const material = new THREE.MeshBasicMaterial({ color: ROOM_COLORS[kind], transparent: true, opacity: 0, depthWrite: false });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x, 0.46, z);
    plane.renderOrder = 5; // drawn after the floor beneath it
    group.add(plane);
    tiles.push(material);
  }

  private building() {
    const whole = new THREE.Group();
    whole.rotation.y = -0.05;
    this.scene.add(whole);
    const lit = (i: number, level: number) => (i * 7 + level * 13) % 5 !== 0; // most windows are lit; a few are dark

    for (let level = 0; level < 3; level += 1) {
      const group = new THREE.Group();
      group.position.y = level * H;
      const bag: Bag = new Map();
      const tiles: THREE.MeshBasicMaterial[] = [];
      const outline: THREE.BufferGeometry[] = [];

      PARTS.forEach((part, p) => {
        if (level >= part.n) return;
        const { x, z, w, d } = part;
        const front = z + d / 2;
        const back = z - d / 2;
        const open = part.kind === "wing" || part.kind === "annexe";
        const corridor = open ? 2.2 : 0; // open corridor along the front
        const room = front - corridor; // z of the classroom wall
        const mid = H / 2 + 0.18;
        const tall = H - 0.36;

        this.put(bag, "slab", w + 0.9, 0.36, d + 0.9, x, 0.18, z); // floor slab, seen as the grey band
        this.put(bag, "floor", w - 0.4, 0.06, d - 0.4, x, 0.39, z);
        this.put(bag, "wall", w, tall, 0.3, x, mid, back);
        this.put(bag, "wall", 0.3, tall, d, x - w / 2, mid, z);
        this.put(bag, "wall", 0.3, tall, d, x + w / 2, mid, z);

        if (open) {
          const bays = Math.round(w / 5.5);
          const span = w / bays;
          for (let i = 0; i < bays; i += 1) {
            const bx = x - w / 2 + span * (i + 0.5);
            // classroom wall with a lit window, set back behind the corridor
            this.put(bag, "wall", span, 1.1, 0.25, bx, 0.91, room);
            this.put(bag, "wall", span, 0.7, 0.25, bx, H - 0.35, room);
            this.put(bag, "wall", 0.7, tall, 0.25, bx - span / 2 + 0.35, mid, room);
            this.put(bag, lit(i + p * 3, level) ? "glassOn" : "glassOff", span - 1.5, 1.75, 0.12, bx + 0.2, 2.35, room - 0.02);
            if (i) this.put(bag, "wall", 0.2, tall, d - corridor - 0.3, x - w / 2 + span * i, mid, (back + room) / 2); // partition
            // corridor: columns and a parapet rail
            this.put(bag, "frame", 0.5, tall, 0.5, x - w / 2 + span * i + 0.25, mid, front - 0.25);
            if (level) this.put(bag, "band", span, 1, 0.16, bx, 0.86, front - 0.1);
            this.put(bag, lit(i + 2, level + 1) ? "glassOn" : "glassOff", span * 0.55, 1.5, 0.1, bx, 2.3, back - 0.18);
            this.tile(group, tiles, this.roomOf(level, p, i), span - 0.5, d - corridor - 0.7, bx, (back + room) / 2);
          }
          this.put(bag, "frame", 0.5, tall, 0.5, x + w / 2 - 0.25, mid, front - 0.25);
        } else {
          // tower and east end: solid blocks with a tall lit opening
          this.put(bag, "wall", w, tall, 0.3, x, mid, front);
          const glassW = part.kind === "tower" ? w * 0.42 : w * 0.5;
          this.put(bag, "glassOn", glassW, H - 1.1, 0.14, x, H / 2 + 0.2, front + 0.16);
          this.put(bag, "frame", glassW + 1.2, 0.3, 0.5, x, H - 0.2, front + 0.2);
          for (const side of [-1, 1]) this.put(bag, "frame", 0.5, tall, 0.5, x + side * (glassW / 2 + 0.6), mid, front + 0.2);
          if (part.kind === "end") this.put(bag, "glassOn", 0.14, H - 1.6, d * 0.5, x + w / 2 + 0.16, H / 2 + 0.2, z);
          this.tile(group, tiles, "class", w - 0.8, d - 0.8, x, z);
        }

        // Roof and cap sit on the top storey of each part, and move with it
        if (level === part.n - 1) {
          this.put(bag, "roofSlab", w + 1.3, 0.45, d + 1.3, x, H + 0.22, z);
          this.put(bag, "roofBand", w + 1.3, 0.7, 0.25, x, H + 0.8, front + 0.5);
          this.put(bag, "roofBand", w + 1.3, 0.7, 0.25, x, H + 0.8, back - 0.5);
          if (!open) {
            this.put(bag, "roofCap", w * 0.72, 2.6, d * 0.62, x, H + 1.75, z);
            this.put(bag, "roofSlab", w * 0.86, 0.35, d * 0.76, x, H + 3.2, z);
          }
        }
        // The entrance portico on the east wing, two storeys tall
        if (p === 3 && level < 2) {
          for (const side of [-1, 1]) this.put(bag, "cap", 0.9, H, 0.9, x + side * 5.4, H / 2, front + 4.6);
          if (level === 1) {
            this.put(bag, "cap", 13, 0.7, 6, x, H - 0.1, front + 2.4);
            this.put(bag, "frame", 9, 1.1, 0.25, x, H + 0.95, front + 5.2); // name board
          }
          if (level === 0) for (let s = 0; s < 3; s += 1) this.put(bag, "slab", 12 - s, 0.22, 1.1, x, 0.11 + s * 0.22, front + 6.4 - s * 1.1);
        }

        const edge = new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 1, H, d + 1));
        edge.translate(x, H / 2 + 0.1, z);
        outline.push(edge);

        const hit = new THREE.Mesh(new THREE.BoxGeometry(w + 1, H, d + 1), new THREE.MeshBasicMaterial({ visible: false }));
        hit.position.set(x, H / 2, z);
        hit.userData.pick = { kind: "level", level };
        group.add(hit);
        this.hits.push(hit);
      });

      const materials: Record<string, THREE.MeshStandardMaterial> = {
        wall: this.std(C.wall),
        band: this.std(C.band),
        frame: this.std(C.frame),
        cap: this.std(C.cap),
        slab: this.std(C.slab),
        roofSlab: this.std(C.slab),
        roofBand: this.std(C.band),
        roofCap: this.std(C.cap),
        floor: this.std(C.floor, { roughness: 1 }),
        glassOff: this.std(C.glassOff, { roughness: 0.2, metalness: 0.5 }),
        glassOn: this.std(0x2a2015, { emissive: 0xffc46b, emissiveIntensity: 1.35, roughness: 0.4 }),
      };
      const mats: THREE.Material[] = [];
      const roofs: THREE.Material[] = [];
      bag.forEach((geometries, key) => {
        const material = materials[key];
        material.transparent = true;
        const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
        mesh.castShadow = key !== "glassOn" && key !== "floor";
        mesh.receiveShadow = true;
        group.add(mesh);
        (key.startsWith("roof") ? roofs : mats).push(material);
      });
      const lines = new THREE.LineSegments(mergeGeometries(outline), new THREE.LineBasicMaterial({ color: C.gold, transparent: true, opacity: 0 }));
      group.add(lines);
      whole.add(group);
      this.levels.push({ group, mats, roofs, outline: lines, tiles, lift: 0, fade: 1, glow: 0, plan: 0 });
    }

    this.anchors = [
      { id: "building", point: new THREE.Vector3(-2, 3 * H + 6, 2) },
      { id: "grounds", point: new THREE.Vector3(-22, 1, 52) },
    ];
  }

  private makeClouds() {
    const texture = this.glowTexture();
    for (let i = 0; i < 18; i += 1) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, color: 0xe9efe8, transparent: true, opacity: 0, depthWrite: false, fog: false }));
      const side = i % 2 ? 1 : -1;
      const scale = 110 + ((i * 53) % 80);
      sprite.scale.set(scale * 1.8, scale, 1);
      sprite.position.set(side * (6 + ((i * 29) % 50)), 20 + ((i * 17) % 34), 30 + ((i * 41) % 70) - 30);
      sprite.userData = { side, x: sprite.position.x };
      sprite.visible = false;
      this.clouds.push(sprite);
      this.scene.add(sprite);
    }
  }

  /* ---- Camera -------------------------------------------------------------------- */
  private viewFor(view: Target): { pos: [number, number, number]; target: [number, number, number] } {
    if (view.kind === "level") {
      const y = view.level * H;
      return { pos: [18, 172 + y, 104], target: [18, y, 6] };
    }
    if (view.kind === "grounds") return { pos: [44, 54, 138], target: [-12, 0, 44] };
    if (view.kind === "wide") return { pos: [30, 150, 190], target: [0, 0, 10] };
    return { pos: [64, 40, 138], target: [4, 7, 4] };
  }

  private setOrbitFrom(position: THREE.Vector3) {
    const offset = position.clone().sub(this.target);
    this.orbit.radius = offset.length();
    this.orbit.polar = Math.acos(THREE.MathUtils.clamp(offset.y / this.orbit.radius, -1, 1));
    this.orbit.azimuth = Math.atan2(offset.x, offset.z);
  }

  private pickAt(clientX: number, clientY: number): Pick {
    const box = this.host.getBoundingClientRect();
    const point = new THREE.Vector2(((clientX - box.left) / box.width) * 2 - 1, -((clientY - box.top) / box.height) * 2 + 1);
    this.raycaster.setFromCamera(point, this.camera);
    for (const hit of this.raycaster.intersectObjects(this.hits, false)) {
      const pick = hit.object.userData.pick as Exclude<Pick, null>;
      // Storeys that have been lifted away cannot be chosen
      if (pick.kind === "level" && this.levels[pick.level].fade < 0.5) continue;
      return pick;
    }
    return null;
  }

  private bindPointer() {
    const el = this.host;
    const onControl = (e: Event) => Boolean((e.target as HTMLElement).closest?.("button, a"));
    const down = (e: PointerEvent) => {
      if (onControl(e)) return;
      this.drag.moved = 0;
      this.drag.x = e.clientX;
      this.drag.y = e.clientY;
      if (e.pointerType === "touch") return; // touch keeps scrolling the page; a tap still selects
      this.drag.on = true;
      el.classList.add("is-dragging");
    };
    const move = (e: PointerEvent) => {
      if (this.drag.on) {
        const dx = e.clientX - this.drag.x;
        const dy = e.clientY - this.drag.y;
        this.drag.moved += Math.abs(dx) + Math.abs(dy);
        this.drag.dAz = THREE.MathUtils.clamp(this.drag.dAz - dx * 0.005, -1.3, 1.3);
        this.drag.dPol = THREE.MathUtils.clamp(this.drag.dPol - dy * 0.003, -0.4, 0.35);
        this.drag.x = e.clientX;
        this.drag.y = e.clientY;
        return;
      }
      if (e.pointerType === "touch" || !el.contains(e.target as Node) || onControl(e)) return this.setHover(null);
      this.setHover(this.pickAt(e.clientX, e.clientY));
    };
    const up = (e: PointerEvent) => {
      const wasDrag = this.drag.on && this.drag.moved > 6;
      const tapMoved = Math.abs(e.clientX - this.drag.x) + Math.abs(e.clientY - this.drag.y);
      this.drag.on = false;
      el.classList.remove("is-dragging");
      if (wasDrag || !el.contains(e.target as Node) || onControl(e)) return;
      if (e.pointerType === "touch" && tapMoved > 10) return;
      const pick = this.pickAt(e.clientX, e.clientY);
      if (pick) this.events.pick(pick);
    };
    const leave = () => this.setHover(null);
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    el.addEventListener("pointerleave", leave);
    this.cleanup.push(() => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      el.removeEventListener("pointerleave", leave);
    });
  }

  private setHover(pick: Pick, silent = false) {
    if (JSON.stringify(pick) === JSON.stringify(this.hovered)) return;
    this.hovered = pick;
    this.host.classList.toggle("is-pointing", Boolean(pick));
    this.applyGlow();
    if (!silent) this.events.hover(pick);
  }

  /** Lights a storey (or the lawn) from outside, e.g. when its name is hovered in the list. */
  hover(pick: Pick) {
    this.setHover(pick, true);
  }

  private applyGlow() {
    const open = this.view.kind === "level" ? this.view.level : -1;
    this.levels.forEach((level, i) => {
      const on = (this.hovered?.kind === "level" && this.hovered.level === i) || open === i;
      gsap.to(level, { glow: on ? 1 : 0, duration: 0.5, ease: "power2.out", overwrite: "auto" });
    });
    gsap.to(this.state, { ring: this.hovered?.kind === "grounds" || this.view.kind === "grounds" ? 1 : 0, duration: 0.6, overwrite: "auto" });
  }

  /** Flies to a view. `panel` says where the text sits, so the picture can move aside for it. */
  go(view: Target, panel: "left" | "right", instant = false) {
    this.view = view;
    const { pos, target } = this.viewFor(view);
    const from = this.camera.position.clone();
    const to = new THREE.Vector3(...pos);
    const targetFrom = this.target.clone();
    const targetTo = new THREE.Vector3(...target);
    const duration = instant ? 0 : 2;
    const ease = "expo.inOut";

    gsap.to(this.drag, { dAz: 0, dPol: 0, duration: duration * 0.6, ease: "power2.out", overwrite: "auto" });
    const path = { t: 0 };
    gsap.killTweensOf(this.orbit);
    gsap.to(path, {
      t: 1,
      duration,
      ease,
      onUpdate: () => {
        this.target.lerpVectors(targetFrom, targetTo, path.t);
        this.setOrbitFrom(from.clone().lerp(to, path.t));
      },
    });
    gsap.to(this.state, { shift: panel === "left" ? -1 : 1, sway: view.kind === "overview" ? 1 : 0.25, duration, ease, overwrite: "auto" });

    // Storeys above the chosen level lift away and thin out; the chosen floor shows its layout
    const open = view.kind === "level" ? view.level : -1;
    this.levels.forEach((level, i) => {
      const above = open >= 0 && i > open;
      gsap.to(level, {
        lift: above ? 16 + (i - open) * 9 : 0,
        fade: above ? 0 : 1,
        plan: i === open ? 1 : 0,
        duration,
        ease,
        overwrite: "auto",
      });
    });
    this.applyGlow();
  }

  /** The opening: cloud parts and the camera comes down onto the campus. */
  intro() {
    const view = this.viewFor({ kind: "overview" });
    this.clouds.forEach((cloud) => {
      cloud.visible = true;
      (cloud.material as THREE.SpriteMaterial).opacity = 0.9;
      cloud.position.x = cloud.userData.x;
    });
    const rise = { y: 90, back: 70 };
    const apply = () => this.setOrbitFrom(new THREE.Vector3(view.pos[0], view.pos[1] + rise.y, view.pos[2] + rise.back));
    apply();
    gsap.to(rise, { y: 0, back: 0, duration: 3.6, ease: "expo.out", onUpdate: apply });
    this.clouds.forEach((cloud, i) => {
      gsap.to(cloud.position, { x: cloud.userData.x + cloud.userData.side * (170 + i * 6), duration: 3.4, ease: "power2.inOut", delay: 0.1 });
      gsap.to(cloud.material, { opacity: 0, duration: 2.6, ease: "power1.in", delay: 0.5, onComplete: () => void (cloud.visible = false) });
    });
  }

  /* ---- Loop ----------------------------------------------------------------------- */
  private resize() {
    const { clientWidth: w, clientHeight: h } = this.host;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.composer?.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.fov = w / h < 0.8 ? 60 : w / h < 1.3 ? 44 : w / h > 2 ? 26 : 32; // narrow screens need a wider lens, very wide ones a longer one
    this.camera.updateProjectionMatrix();
    this.render();
  }

  private start() {
    if (this.running || this.disposed) return;
    this.running = true;
    const tick = () => {
      if (!this.running) return;
      this.render();
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private stop() {
    this.running = false;
    cancelAnimationFrame(this.frame);
  }

  private render() {
    const t = (performance.now() - this.began) / 1000;
    const { clientWidth: w, clientHeight: h } = this.host;
    const azimuth = this.orbit.azimuth + this.drag.dAz + Math.sin(t * 0.14) * 0.09 * this.state.sway;
    const polar = THREE.MathUtils.clamp(this.orbit.polar + this.drag.dPol, 0.2, 1.5);
    const r = this.orbit.radius;
    this.camera.position.set(this.target.x + r * Math.sin(polar) * Math.sin(azimuth), this.target.y + r * Math.cos(polar), this.target.z + r * Math.sin(polar) * Math.cos(azimuth));
    this.camera.lookAt(this.target);

    // On wide screens the picture moves aside for the text
    const shift = w > 899 ? this.state.shift * 0.16 : 0;
    if (Math.abs(shift) > 0.001) this.camera.setViewOffset(w, h, w * shift, 0, w, h);
    else this.camera.clearViewOffset();

    const pulse = 0.72 + Math.sin(t * 2.4) * 0.28;
    this.levels.forEach((level, i) => {
      level.group.position.y = i * H + level.lift;
      level.group.visible = level.fade > 0.02;
      level.mats.forEach((material) => {
        material.opacity = level.fade;
        material.depthWrite = level.fade > 0.9;
      });
      level.roofs.forEach((material) => {
        // the roof over an opened floor clears away so the rooms beneath can be seen
        material.opacity = level.fade * (1 - level.plan);
        material.depthWrite = material.opacity > 0.9;
        material.visible = material.opacity > 0.02;
      });
      (level.outline.material as THREE.LineBasicMaterial).opacity = (0.16 + level.glow * pulse * 0.84) * level.fade;
      level.tiles.forEach((tile) => {
        tile.opacity = level.plan * 0.82;
      });
    });
    (this.ring.material as THREE.MeshBasicMaterial).opacity = this.state.ring * pulse;
    this.ring.scale.setScalar(1 + Math.sin(t * 1.4) * 0.03 * this.state.ring);
    this.flags.forEach((flag) => {
      flag.rotation.y = Math.sin(t * 2 + flag.userData.wave) * 0.35;
    });

    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);

    const v = new THREE.Vector3();
    this.events.anchors(
      this.anchors.map(({ id, point }) => {
        v.copy(point).project(this.camera);
        return { id, x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, visible: v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 };
      }),
    );
  }

  dispose() {
    this.disposed = true;
    this.stop();
    this.observer.disconnect();
    this.visibility.disconnect();
    this.cleanup.forEach((fn) => fn());
    gsap.killTweensOf([this.orbit, this.state, this.drag, ...this.levels]);
    this.scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      mesh.geometry?.dispose();
      const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(material)) material.forEach((item) => item.dispose());
      else material?.dispose();
    });
    this.composer?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.host.classList.remove("is-dragging", "is-pointing");
  }
}

/** True when the browser can draw the model. */
export function canRender3D() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}
