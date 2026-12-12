/*
 * The live 3D ƒ that travels the home page: the molten glass mark (brand/render/glyph.mjs, same
 * geometry and material) on a transparent canvas laid over the whole page.
 *
 * Glass needs something behind it to bend. WebGL can't see the page, so a backdrop paints what
 * lies behind the glass (the page's ground, the hero's engineering paper and the warm light)
 * into the transmission pass only: the glass refracts it, while the canvas itself stays clear
 * and the real page shows around the glyph. The key light casts the glyph's own shadow in molten
 * orange, the coloured light that passes through orange glass, onto whatever lies beneath.
 *
 * Imperative and framework-free; GlyphConductor drives it with setPose() and draw() once per
 * frame. Loaded on demand, after the page is interactive.
 */
import {
  CapsuleGeometry,
  CanvasTexture,
  Color,
  CubicBezierCurve3,
  CurvePath,
  DirectionalLight,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  ShadowMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
  VSMShadowMap,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Theme = {
  dark: boolean;
  /** The page's canvas colour, e.g. #f4f5f7. */
  ground: string;
  /** Ink colour, for the paper's lines. */
  ink: string;
};

/**
 * Engineering paper, matched line for line by `.hero-paper` in globals.css (the stand-in
 * before the scene paints and without WebGL): 24 px squares, a heavier line every fifth, and
 * axes through the origin, fading out in an ellipse around it.
 */
export const PAPER = { cell: 24, every: 5, minor: 0.045, major: 0.095, axis: 0.15 };

export type Pose = {
  /** Centre of the glyph, CSS px from the canvas's top left. */
  x: number;
  y: number;
  /** Glyph height in CSS px. 0 hides it. */
  height: number;
  /** Extra turn around the vertical axis, radians. */
  spin: number;
  /** Turn in the screen plane, radians. */
  roll: number;
  /** 0–1: the paper's opacity, and where its axes cross (CSS px). */
  paper: number;
  originX: number;
  originY: number;
  /** 0–1: how strongly the glass casts its orange light (its shadow). */
  shadow: number;
  /** The warm light pool: centre and radius in CSS px, strength 0–1. */
  glowX: number;
  glowY: number;
  glowRadius: number;
  glow: number;
};

const GLYPH_HEIGHT = 513.4; // icon units, the stroked glyph's bounds
/**
 * The canvas only covers the glyph, its shadow and its turn: a box around its centre, in glyph
 * heights (more to the bottom right, where the key light throws the shadow).
 */
const BOX = { left: 0.64, right: 0.78, top: 0.64, bottom: 0.8 };
/** Canvas sizes step in CSS px, so a glyph that grows or shrinks reallocates rarely. */
const BOX_STEP = 64;
/** The most device pixels the canvas may hold; a huge glyph renders at a lower density. */
const MAX_PIXELS = 2_400_000;
const FOV = 30;
const DISTANCE = 2400;
const AMBER = "#FFC21A";
const ORANGE = "#FF6A10";
const EMBER = "#E8261A";

const P = (x: number, y: number, z = 0) => new Vector3(x - 512, 512 - y, z);

function glyphCurve(depth: number) {
  const path = new CurvePath<Vector3>();
  path.add(
    new CubicBezierCurve3(
      P(642, 322, -depth),
      P(618, 272, -depth * 0.9),
      P(554, 274, -depth * 0.3),
      P(536, 334, 0),
    ),
  );
  path.add(
    new CubicBezierCurve3(P(536, 334, 0), P(520, 388, 0), P(504, 590, 0), P(488, 688, depth * 0.2)),
  );
  path.add(
    new CubicBezierCurve3(
      P(488, 688, depth * 0.2),
      P(474, 752, depth * 0.5),
      P(416, 758, depth * 0.9),
      P(384, 712, depth),
    ),
  );
  return path;
}

function rampTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 4;
  const g = canvas.getContext("2d")!;
  const gradient = g.createLinearGradient(0, 0, 512, 0);
  gradient.addColorStop(0, AMBER);
  gradient.addColorStop(0.4, ORANGE);
  gradient.addColorStop(1, EMBER);
  g.fillStyle = gradient;
  g.fillRect(0, 0, 512, 4);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Molten glass, tuned per appearance exactly as the icon renders are. */
function moltenMaterial(color: string | null, ramp: CanvasTexture | null) {
  return new MeshPhysicalMaterial({
    color: ramp ? "#ffffff" : color!,
    map: ramp,
    emissive: new Color(ramp ? "#ffffff" : color!),
    emissiveMap: ramp,
    thickness: 90,
    roughness: 0.025,
    ior: 1.5,
    dispersion: 6,
    attenuationColor: new Color("#ff9a3c"),
    attenuationDistance: 150,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    specularIntensity: 1,
  });
}

const BACKDROP_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}`;

const BACKDROP_FRAGMENT = /* glsl */ `
uniform vec3 uGround;
uniform vec3 uInk;
uniform vec3 uCore;
uniform vec3 uEdge;
uniform float uCoreAlpha;
uniform float uEdgeAlpha;
uniform vec2 uRes;
uniform vec2 uOffset;
uniform vec2 uSize;
uniform vec2 uGlowPos;
uniform float uGlowRadius;
uniform float uGlow;
uniform vec2 uOrigin;
uniform float uDpr;
uniform float uPaper;
uniform float uCell;
uniform float uEvery;
uniform vec3 uLines;
varying vec2 vUv;

// Coverage of a 1 CSS px line repeating every cell (device px), starting at the origin.
float line(float p, float cell) {
  return 1.0 - smoothstep(uDpr, uDpr + 1.0, mod(p, cell));
}

// The single line through the origin.
float axisLine(float p) {
  return step(0.0, p) * (1.0 - smoothstep(uDpr, uDpr + 1.0, p));
}

// Mixing happens in display space, as CSS's color-mix does, so the scene's paper and glow match
// the DOM stand-in in both themes (in linear light, 4.5% ink on graphite reads as a bold grid).
vec3 toDisplay(vec3 c) { return pow(c, vec3(1.0 / 2.2)); }
vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }

void main() {
  // The canvas covers only the glyph's box; uOffset places it in the viewport (device px, y up).
  vec2 px = uOffset + vUv * uSize;
  vec2 d = (px - uGlowPos) / vec2(uGlowRadius * 0.9, uGlowRadius * 0.7);
  float r = length(d);
  vec3 color = toDisplay(uGround);
  color = mix(color, toDisplay(uEdge), uEdgeAlpha * uGlow * (1.0 - smoothstep(0.0, 1.0, r * 0.62)));
  color = mix(color, toDisplay(uCore), uCoreAlpha * uGlow * (1.0 - smoothstep(0.0, 1.0, r * 1.15)));
  // The paper: y runs down, as in CSS, so the lines meet the DOM stand-in exactly.
  vec2 p = vec2(px.x, uRes.y - px.y) - uOrigin;
  float cell = uCell * uDpr;
  float minor = max(line(p.x, cell), line(p.y, cell));
  float major = max(line(p.x, cell * uEvery), line(p.y, cell * uEvery));
  float axis = max(axisLine(p.x), axisLine(p.y));
  float ink = 1.0 - (1.0 - minor * uLines.x) * (1.0 - major * uLines.y) * (1.0 - axis * uLines.z);
  vec2 q = p / (uRes * vec2(0.5, 0.55));
  float fade = 1.0 - smoothstep(0.25, 1.0, length(q));
  color = toLinear(mix(color, toDisplay(uInk), ink * fade * uPaper));
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}`;

export class GlassScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(FOV, 1, 10, 10000);
  private glyph = new Group();
  private materials: MeshPhysicalMaterial[] = [];
  private backdrop: ShaderMaterial;
  private cast: ShadowMaterial;
  private castOpacity = 0.18;
  private castPlane: Mesh;
  private key: DirectionalLight;
  private canvas: HTMLCanvasElement;
  /** The viewport, in CSS px, and the screen's density (capped). */
  private width = 1;
  private height = 1;
  private maxDpr = 1;
  /** The canvas as allocated: its box in CSS px and the density it renders at. */
  private box = { left: 0, top: 0, width: 0, height: 0 };
  private dpr = 1;
  private shown = false;
  private pose: Pose = {
    x: 0,
    y: 0,
    height: 0,
    spin: 0,
    roll: 0,
    paper: 1,
    originX: 0,
    originY: 0,
    shadow: 1,
    glowX: 0,
    glowY: 0,
    glowRadius: 1,
    glow: 1,
  };
  private pointer = new Vector2();
  private tilt = new Vector2();
  private start = performance.now();
  private lost = false;
  /** When the first frame was drawn: the glass then rises into place once. */
  private introStart = 0;
  onFirstFrame: (() => void) | null = null;
  onLost: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.transmissionResolutionScale = 0.6;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = VSMShadowMap;

    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      this.lost = true;
      this.onLost?.();
    });

    const pmrem = new PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Backdrop: the ground, the paper and the light pool, as one full-screen quad. It is drawn
    // only into the transmission pass (a render target), so the glass bends it while the canvas
    // stays transparent and the page shows through.
    this.backdrop = new ShaderMaterial({
      vertexShader: BACKDROP_VERTEX,
      fragmentShader: BACKDROP_FRAGMENT,
      depthWrite: false,
      uniforms: {
        uGround: { value: new Color() },
        uInk: { value: new Color() },
        uCore: { value: new Color("#ff7a1a") },
        uEdge: { value: new Color("#ffb648") },
        uCoreAlpha: { value: 0.34 },
        uEdgeAlpha: { value: 0.16 },
        uRes: { value: new Vector2(1, 1) },
        uOffset: { value: new Vector2() },
        uSize: { value: new Vector2(1, 1) },
        uGlowPos: { value: new Vector2() },
        uGlowRadius: { value: 1 },
        uGlow: { value: 1 },
        uOrigin: { value: new Vector2() },
        uDpr: { value: 1 },
        uPaper: { value: 1 },
        uCell: { value: PAPER.cell },
        uEvery: { value: PAPER.every },
        uLines: { value: new Vector3(PAPER.minor, PAPER.major, PAPER.axis) },
      },
    });
    const quad = new Mesh(new PlaneGeometry(2, 2), this.backdrop);
    quad.frustumCulled = false;
    quad.renderOrder = -1;
    quad.onBeforeRender = (renderer) => {
      this.backdrop.colorWrite = renderer.getRenderTarget() !== null;
    };
    this.scene.add(quad);

    // The ƒ: stem with its ramp, round caps and the crossbar.
    const ramp = rampTexture();
    const stemMaterial = moltenMaterial(null, ramp);
    const topMaterial = moltenMaterial(AMBER, null);
    const tailMaterial = moltenMaterial(EMBER, null);
    const barMaterial = moltenMaterial("#FF8A1A", null);
    this.materials = [stemMaterial, topMaterial, tailMaterial, barMaterial];

    const radius = 33;
    const path = glyphCurve(30);
    const stem = new Mesh(new TubeGeometry(path, 180, radius, 40, false), stemMaterial);
    const cap = new SphereGeometry(radius, 40, 20);
    const top = new Mesh(cap, topMaterial);
    top.position.copy(path.getPoint(0));
    const tail = new Mesh(cap, tailMaterial);
    tail.position.copy(path.getPoint(1));
    const bar = new Mesh(new CapsuleGeometry(radius, 598 - 432, 20, 40), barMaterial);
    bar.rotation.z = Math.PI / 2;
    bar.position.copy(P(515, 472, 6));
    this.glyph.add(stem, top, tail, bar);
    for (const mesh of [stem, top, tail, bar]) mesh.castShadow = true;
    this.scene.add(this.glyph);

    // The key light, from the top left, follows the glyph so its shadow camera stays tight.
    this.key = new DirectionalLight("#ffffff", 2.4);
    this.key.castShadow = true;
    // The shadow is a soft blur, so a small map with half the radius (in texels) looks the same.
    this.key.shadow.mapSize.set(512, 512);
    this.key.shadow.radius = 11;
    this.key.shadow.blurSamples = 12;
    this.key.shadow.bias = -0.0005;
    const fill = new DirectionalLight("#ffffff", 0.8);
    fill.position.set(800, -400, 600);
    this.scene.add(this.key, this.key.target, fill);

    // The paper behind the glyph receives its shadow as molten light ("castLight" in the brand).
    this.cast = new ShadowMaterial({
      color: ORANGE,
      opacity: 0.3,
      depthWrite: false,
      premultipliedAlpha: true,
    });
    this.castPlane = new Mesh(new PlaneGeometry(1, 1), this.cast);
    this.castPlane.receiveShadow = true;
    this.castPlane.renderOrder = 0;
    this.scene.add(this.castPlane);

    this.camera.position.set(0, 0, DISTANCE);
  }

  setTheme(theme: Theme) {
    const u = this.backdrop.uniforms;
    (u.uGround.value as Color).set(theme.ground);
    (u.uInk.value as Color).set(theme.ink);
    (u.uCore.value as Color).set(theme.dark ? "#ff5a10" : "#ff7a1a");
    (u.uEdge.value as Color).set(theme.dark ? "#ff8a28" : "#ffb648");
    u.uCoreAlpha.value = theme.dark ? 0.3 : 0.32;
    u.uEdgeAlpha.value = theme.dark ? 0.12 : 0.16;
    for (const material of this.materials) {
      material.transmission = theme.dark ? 0.72 : 0.5;
      material.emissiveIntensity = theme.dark ? 0.46 : 0.12;
      material.envMapIntensity = theme.dark ? 1.5 : 1.2;
    }
    this.castOpacity = theme.dark ? 0.26 : 0.18;
    this.renderer.toneMappingExposure = theme.dark ? 1 : 0.92;
  }

  /** The viewport the glyph moves in (CSS px) and the screen's density. */
  setSize(width: number, height: number, dpr: number) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.maxDpr = dpr;
    this.camera.aspect = this.width / this.height;
    // Force the canvas box to be worked out again for the new viewport.
    this.box = { left: 0, top: 0, width: 0, height: 0 };
    (this.backdrop.uniforms.uRes.value as Vector2).set(this.width * dpr, this.height * dpr);
    this.applyPose();
  }

  setPose(pose: Pose) {
    this.pose = pose;
    this.applyPose();
  }

  /** Pointer position in −1…1 across the canvas; the glass leans toward it. */
  setPointer(x: number, y: number) {
    this.pointer.set(x, y);
  }

  dispose() {
    this.scene.traverse((object) => {
      if (object instanceof Mesh) object.geometry.dispose();
    });
    for (const material of this.materials) material.dispose();
    this.backdrop.dispose();
    this.cast.dispose();
    this.renderer.dispose();
  }

  private applyPose() {
    const unitsPerPx = (2 * DISTANCE * Math.tan(((FOV / 2) * Math.PI) / 180)) / this.height;
    const { x, y, height, paper, glow, glowX, glowY, glowRadius, originX, originY } = this.pose;
    this.glyph.visible = height > 0.5;
    this.glyph.position.set(
      (x - this.width / 2) * unitsPerPx,
      -(y - this.height / 2) * unitsPerPx,
      0,
    );
    this.glyph.scale.setScalar(Math.max(0.0001, (height * unitsPerPx) / GLYPH_HEIGHT));
    const u = this.backdrop.uniforms;
    (u.uGlowPos.value as Vector2).set(glowX * this.dpr, (this.height - glowY) * this.dpr);
    u.uGlowRadius.value = Math.max(1, glowRadius * this.dpr);
    u.uGlow.value = glow;
    u.uPaper.value = paper;
    (u.uOrigin.value as Vector2).set(originX * this.dpr, originY * this.dpr);
    this.cast.opacity = this.castOpacity * this.pose.shadow;
  }

  /** Whether the glyph is on screen at all; the conductor skips drawing when it isn't. */
  get visible() {
    const { x, y, height } = this.pose;
    const margin = height * 1.2;
    return (
      height > 0.5 &&
      x > -margin &&
      x < this.width + margin &&
      y > -margin &&
      y < this.height + margin
    );
  }

  /**
   * Keeps the paper a fixed distance behind the glyph (in glyph units, so the shadow's offset
   * scales with it) and aims the key light at it.
   */
  private placeLight() {
    const scale = this.glyph.scale.x;
    const g = this.glyph.position;
    this.castPlane.position.set(g.x, g.y, g.z - 120 * scale);
    const span = GLYPH_HEIGHT * scale * 3;
    this.castPlane.scale.set(span, span, 1);
    this.key.target.position.copy(g);
    this.key.position.set(g.x - 420, g.y + 620, g.z + 1600);
    const reach = GLYPH_HEIGHT * scale * 0.85;
    const camera = this.key.shadow.camera;
    camera.left = -reach;
    camera.right = reach;
    camera.top = reach;
    camera.bottom = -reach;
    camera.near = 1;
    camera.far = 4000;
    camera.updateProjectionMatrix();
  }

  /** Whether the glass has come to rest: drawing it less often then shows no difference. */
  get settled() {
    return this.introStart > 0 && this.tilt.distanceToSquared(this.pointer) < 1e-5;
  }

  /** Hides the canvas while the glyph is off screen (nothing is drawn then). */
  hide() {
    if (!this.shown) return;
    this.shown = false;
    this.canvas.style.visibility = "hidden";
  }

  /**
   * Sizes and places the canvas over the glyph's box (clipped to the viewport) and points the
   * camera at that part of the view. The camera's full view stays the viewport, so the glyph
   * renders exactly as it would on a full-screen canvas, for a fraction of the pixels.
   */
  private placeCanvas() {
    const { x, y, height } = this.pose;
    const W = this.width;
    const H = this.height;
    const left = Math.max(0, x - height * BOX.left);
    const right = Math.min(W, x + height * BOX.right);
    const top = Math.max(0, y - height * BOX.top);
    const bottom = Math.min(H, y + height * BOX.bottom);
    const need = { width: right - left, height: bottom - top };
    const step = (v: number, max: number) =>
      Math.min(max, Math.ceil((v + 8) / BOX_STEP) * BOX_STEP);
    let { width, height: tall } = this.box;
    if (
      need.width > width ||
      need.height > tall ||
      need.width < width * 0.55 ||
      need.height < tall * 0.55 ||
      width > W ||
      tall > H
    ) {
      width = step(need.width, W);
      tall = step(need.height, H);
      const density = Math.sqrt(MAX_PIXELS / (width * tall));
      this.dpr = Math.max(1, Math.min(this.maxDpr, Math.floor(density * 4) / 4));
      this.renderer.setPixelRatio(this.dpr);
      this.renderer.setSize(width, tall, false);
      this.canvas.style.width = `${width}px`;
      this.canvas.style.height = `${tall}px`;
      this.backdrop.uniforms.uDpr.value = this.dpr;
      (this.backdrop.uniforms.uRes.value as Vector2).set(W * this.dpr, H * this.dpr);
      (this.backdrop.uniforms.uSize.value as Vector2).set(width * this.dpr, tall * this.dpr);
    }
    // Centre the canvas on the box, inside the viewport.
    const boxLeft = Math.round(
      Math.min(Math.max(0, (left + right) / 2 - width / 2), Math.max(0, W - width)),
    );
    const boxTop = Math.round(
      Math.min(Math.max(0, (top + bottom) / 2 - tall / 2), Math.max(0, H - tall)),
    );
    this.box = { left: boxLeft, top: boxTop, width, height: tall };
    this.camera.setViewOffset(W, H, boxLeft, boxTop, width, tall);
    (this.backdrop.uniforms.uOffset.value as Vector2).set(
      boxLeft * this.dpr,
      (H - boxTop - tall) * this.dpr,
    );
    this.canvas.style.transform = `translate3d(${boxLeft}px, ${boxTop}px, 0)`;
    if (!this.shown) {
      this.shown = true;
      this.canvas.style.visibility = "visible";
    }
  }

  /** Draws one frame. The glass sways a little with time and leans toward the pointer. */
  draw() {
    if (this.lost) return;
    this.placeCanvas();
    const now = performance.now();
    const t = (now - this.start) / 1000;
    const idle = 1;
    if (!this.introStart) this.introStart = now;
    const intro = Math.min(1, (now - this.introStart) / 1600);
    const settle = 1 - Math.pow(1 - intro, 4);
    this.applyPose();
    this.glyph.scale.multiplyScalar(0.72 + 0.28 * settle);
    this.glyph.position.y -= (1 - settle) * 120 * this.glyph.scale.x;
    this.placeLight();
    // Ease the lean toward the pointer so the glass feels heavy.
    this.tilt.lerp(this.pointer, 0.06);
    this.glyph.rotation.set(
      -0.05 + idle * 0.035 * Math.sin(t * 0.37) - this.tilt.y * 0.22,
      0.14 +
        idle * 0.12 * Math.sin(t * 0.5) +
        this.tilt.x * 0.38 +
        this.pose.spin -
        (1 - settle) * 1.6,
      idle * 0.02 * Math.sin(t * 0.29) + this.pose.roll,
    );
    this.renderer.render(this.scene, this.camera);
    if (this.onFirstFrame) {
      const done = this.onFirstFrame;
      this.onFirstFrame = null;
      done();
    }
  }
}
