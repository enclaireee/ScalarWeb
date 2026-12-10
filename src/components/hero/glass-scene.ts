/*
 * The hero's live 3D scene: the molten glass ƒ (brand/render/glyph.mjs, same geometry and
 * material) in front of a backdrop that paints the page's own ground, the warm light the glass
 * throws, and the "Scalar" wordmark. Because the backdrop is part of the scene, the glass
 * genuinely refracts the wordmark and the light behind it.
 *
 * Imperative and framework-free; HeroStage drives it with setPose() from the scroll position.
 * Loaded on demand, after the page is interactive.
 */
import {
  CapsuleGeometry,
  CanvasTexture,
  Color,
  CubicBezierCurve3,
  CurvePath,
  DirectionalLight,
  Group,
  LinearFilter,
  Mesh,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Theme = {
  dark: boolean;
  /** The page's canvas colour, e.g. #f4f5f7. */
  ground: string;
  /** Wordmark colour. */
  ink: string;
};

export type Wordmark = {
  text: string;
  /** CSS font shorthand, resolved from the DOM heading so both match. */
  font: string;
  /** Left edge and alphabetic baseline of the text, in CSS px from the canvas's top left. */
  x: number;
  baseline: number;
  letterSpacing: string;
};

export type Pose = {
  /** Centre of the glyph, CSS px from the canvas's top left. */
  x: number;
  y: number;
  /** Glyph height in CSS px. 0 hides it. */
  height: number;
  /** Extra turn around the vertical axis, radians. */
  spin: number;
  /** 0–1: the wordmark's opacity. */
  wordmark: number;
  /** The warm light pool: centre and radius in CSS px, strength 0–1. */
  glowX: number;
  glowY: number;
  glowRadius: number;
  glow: number;
};

const GLYPH_HEIGHT = 513.4; // icon units, the stroked glyph's bounds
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
uniform vec2 uGlowPos;
uniform float uGlowRadius;
uniform float uGlow;
uniform sampler2D uText;
uniform float uTextAlpha;
varying vec2 vUv;
void main() {
  vec2 px = vUv * uRes;
  vec2 d = (px - uGlowPos) / vec2(uGlowRadius * 0.9, uGlowRadius * 0.7);
  float r = length(d);
  vec3 color = uGround;
  color = mix(color, uEdge, uEdgeAlpha * uGlow * (1.0 - smoothstep(0.0, 1.0, r * 0.62)));
  color = mix(color, uCore, uCoreAlpha * uGlow * (1.0 - smoothstep(0.0, 1.0, r * 1.15)));
  float text = texture2D(uText, vUv).a * uTextAlpha;
  color = mix(color, uInk, text);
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
  private textCanvas = document.createElement("canvas");
  private textTexture: CanvasTexture;
  private width = 1;
  private height = 1;
  private dpr = 1;
  private pose: Pose = {
    x: 0,
    y: 0,
    height: 0,
    spin: 0,
    wordmark: 1,
    glowX: 0,
    glowY: 0,
    glowRadius: 1,
    glow: 1,
  };
  private pointer = new Vector2();
  private tilt = new Vector2();
  private frame = 0;
  private running = false;
  private still = false;
  private start = performance.now();
  private wordmark: Wordmark | null = null;
  private theme: Theme | null = null;
  private lost = false;
  /** When the first frame was drawn: the glass then rises into place once. */
  private introStart = 0;
  onFirstFrame: (() => void) | null = null;
  onLost: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.transmissionResolutionScale = 0.6;

    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      this.lost = true;
      this.stop();
      this.onLost?.();
    });

    const pmrem = new PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Backdrop: the ground, the light pool and the wordmark, as one opaque full-screen quad.
    this.textTexture = new CanvasTexture(this.textCanvas);
    this.textTexture.minFilter = LinearFilter;
    this.textTexture.generateMipmaps = false;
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
        uGlowPos: { value: new Vector2() },
        uGlowRadius: { value: 1 },
        uGlow: { value: 1 },
        uText: { value: this.textTexture },
        uTextAlpha: { value: 1 },
      },
    });
    const quad = new Mesh(new PlaneGeometry(2, 2), this.backdrop);
    quad.frustumCulled = false;
    quad.renderOrder = -1;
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
    const stem = new Mesh(new TubeGeometry(path, 260, radius, 56, false), stemMaterial);
    const cap = new SphereGeometry(radius, 56, 28);
    const top = new Mesh(cap, topMaterial);
    top.position.copy(path.getPoint(0));
    const tail = new Mesh(cap, tailMaterial);
    tail.position.copy(path.getPoint(1));
    const bar = new Mesh(new CapsuleGeometry(radius, 598 - 432, 28, 56), barMaterial);
    bar.rotation.z = Math.PI / 2;
    bar.position.copy(P(515, 472, 6));
    this.glyph.add(stem, top, tail, bar);
    this.scene.add(this.glyph);

    const key = new DirectionalLight("#ffffff", 2.4);
    key.position.set(-600, 900, 1400);
    const fill = new DirectionalLight("#ffffff", 0.8);
    fill.position.set(800, -400, 600);
    this.scene.add(key, fill);

    this.camera.position.set(0, 0, DISTANCE);
  }

  setTheme(theme: Theme) {
    this.theme = theme;
    const u = this.backdrop.uniforms;
    (u.uGround.value as Color).set(theme.ground);
    (u.uInk.value as Color).set(theme.ink);
    (u.uCore.value as Color).set(theme.dark ? "#ff5a10" : "#ff7a1a");
    (u.uEdge.value as Color).set(theme.dark ? "#ff8a28" : "#ffb648");
    u.uCoreAlpha.value = theme.dark ? 0.3 : 0.32;
    u.uEdgeAlpha.value = theme.dark ? 0.12 : 0.16;
    for (const material of this.materials) {
      material.transmission = theme.dark ? 1 : 0.5;
      material.emissiveIntensity = theme.dark ? 0.34 : 0.12;
      material.envMapIntensity = theme.dark ? 1.5 : 1.2;
    }
    this.renderer.toneMappingExposure = theme.dark ? 1 : 0.92;
    this.drawWordmark();
    this.requestRender();
  }

  setWordmark(wordmark: Wordmark | null) {
    this.wordmark = wordmark;
    this.drawWordmark();
    this.requestRender();
  }

  setSize(width: number, height: number, dpr: number) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.dpr = dpr;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    (this.backdrop.uniforms.uRes.value as Vector2).set(this.width * dpr, this.height * dpr);
    this.drawWordmark();
    this.applyPose();
    this.requestRender();
  }

  setPose(pose: Pose) {
    this.pose = pose;
    this.applyPose();
    this.requestRender();
  }

  /** Pointer position in −1…1 across the canvas; the glass leans toward it. */
  setPointer(x: number, y: number) {
    this.pointer.set(x, y);
    this.requestRender();
  }

  /** Reduce Motion: no idle sway and no lean; scroll still places the glyph. */
  setStill(still: boolean) {
    this.still = still;
    this.requestRender();
  }

  startLoop() {
    if (this.running || this.lost) return;
    this.running = true;
    const tick = () => {
      if (!this.running) return;
      this.render();
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.frame);
  }

  dispose() {
    this.stop();
    this.scene.traverse((object) => {
      if (object instanceof Mesh) object.geometry.dispose();
    });
    for (const material of this.materials) material.dispose();
    this.backdrop.dispose();
    this.textTexture.dispose();
    this.renderer.dispose();
  }

  private requestRender() {
    if (!this.running && !this.lost) this.render();
  }

  private drawWordmark() {
    const canvas = this.textCanvas;
    const w = Math.round(this.width * this.dpr);
    const h = Math.round(this.height * this.dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      // GPU storage is fixed at first upload: a new size needs a fresh allocation.
      this.textTexture.dispose();
    }
    const g = canvas.getContext("2d")!;
    g.clearRect(0, 0, w, h);
    if (this.wordmark && this.theme) {
      g.save();
      g.scale(this.dpr, this.dpr);
      g.font = this.wordmark.font;
      g.textBaseline = "alphabetic";
      g.fillStyle = "#fff";
      const spaced = g as CanvasRenderingContext2D & { letterSpacing?: string };
      if ("letterSpacing" in spaced) {
        spaced.letterSpacing = this.wordmark.letterSpacing;
        g.fillText(this.wordmark.text, this.wordmark.x, this.wordmark.baseline);
      } else {
        // Older canvases have no letterSpacing: place each letter by the DOM's own advances.
        const tracking = parseFloat(this.wordmark.letterSpacing) || 0;
        let x = this.wordmark.x;
        for (const letter of this.wordmark.text) {
          g.fillText(letter, x, this.wordmark.baseline);
          x += g.measureText(letter).width + tracking;
        }
      }
      g.restore();
    }
    this.textTexture.needsUpdate = true;
  }

  private applyPose() {
    const unitsPerPx = (2 * DISTANCE * Math.tan(((FOV / 2) * Math.PI) / 180)) / this.height;
    const { x, y, height, wordmark, glow, glowX, glowY, glowRadius } = this.pose;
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
    u.uTextAlpha.value = wordmark;
  }

  private render() {
    if (this.lost) return;
    const now = performance.now();
    const t = (now - this.start) / 1000;
    const idle = this.still ? 0 : 1;
    if (!this.introStart) this.introStart = now;
    const intro = this.still ? 1 : Math.min(1, (now - this.introStart) / 1600);
    const settle = 1 - Math.pow(1 - intro, 4);
    this.applyPose();
    this.glyph.scale.multiplyScalar(0.72 + 0.28 * settle);
    this.glyph.position.y -= (1 - settle) * 120 * this.glyph.scale.x;
    // Ease the lean toward the pointer so the glass feels heavy.
    const target = this.still ? new Vector2() : this.pointer;
    this.tilt.lerp(target, 0.06);
    this.glyph.rotation.set(
      -0.05 + idle * 0.035 * Math.sin(t * 0.37) - this.tilt.y * 0.22,
      0.14 +
        idle * 0.12 * Math.sin(t * 0.5) +
        this.tilt.x * 0.38 +
        this.pose.spin -
        (1 - settle) * 1.6,
      idle * 0.02 * Math.sin(t * 0.29),
    );
    this.renderer.render(this.scene, this.camera);
    if (this.onFirstFrame) {
      const done = this.onFirstFrame;
      this.onFirstFrame = null;
      done();
    }
  }
}
