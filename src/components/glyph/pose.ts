/*
 * Shared maths for the travelling ƒ. A pose says where the glyph is on screen (viewport CSS px),
 * how big it is, how it is turned, and the light it throws. Every section computes its own poses;
 * the conductor blends between them as the visitor scrolls from one section to the next.
 */

export type GlyphPose = {
  /** Centre of the glyph, viewport px. */
  x: number;
  y: number;
  /** Glyph height in px. */
  height: number;
  /** Extra turn around the vertical axis, radians. */
  spin: number;
  /** Turn in the screen plane, radians. */
  roll: number;
  /** A flat stand-in on the page shows instead (the Quick Bar's slot, the nav's mark). */
  hidden: boolean;
  /** 0–1: the warm pool of light behind the glass, its centre and radius in px. */
  glow: number;
  glowX: number;
  glowY: number;
  glowRadius: number;
  /** 0–1: the orange light the glass casts as its shadow. */
  shadow: number;
  /** 0–1: the hero's engineering paper (for the glass to bend), and where its axes cross. */
  paper: number;
  paperX: number;
  paperY: number;
};

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const range = (p: number, [a, b]: readonly [number, number]) => clamp01((p - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** Half a cosine: the gentlest ease, with the lowest top speed. */
export const easeSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(t));

/**
 * The glyph's own proportions, as fractions of its height, measured from its centre
 * (src/lib/glyph.ts bounds): the tip of the tail, and the low point of the tail's curve it
 * stands on.
 */
export const GLYPH_TAIL_TIP = { x: -0.251, y: 0.385 };
export const GLYPH_FOOT = { x: -0.12, y: 0.47 };

/** A pose with the defaults filled in: no turn, no light pool, a full shadow. */
export function pose(x: number, y: number, height: number, extra: Partial<GlyphPose> = {}) {
  return {
    x,
    y,
    height,
    spin: 0,
    roll: 0,
    hidden: false,
    glow: 0,
    glowX: x,
    glowY: y,
    glowRadius: height * 0.9,
    shadow: 1,
    paper: 0,
    paperX: 0,
    paperY: 0,
    ...extra,
  } satisfies GlyphPose;
}

/** The glyph standing on a point: its foot (the bottom of the tail's curve) touches it. */
export function standOn(footX: number, footY: number, height: number, extra?: Partial<GlyphPose>) {
  return pose(footX - GLYPH_FOOT.x * height, footY - GLYPH_FOOT.y * height, height, extra);
}

/** The glyph with the tip of its tail on a point, like a pen. */
export function penAt(tipX: number, tipY: number, height: number, extra?: Partial<GlyphPose>) {
  return pose(tipX - GLYPH_TAIL_TIP.x * height, tipY - GLYPH_TAIL_TIP.y * height, height, extra);
}

export type TravelStyle = {
  /** Full turns around the vertical axis on the way. */
  turns?: number;
  /** How high the arc lifts, relative to the default. */
  lift?: number;
  /** Ease the progress here (false when the caller has already eased it). */
  ease?: boolean;
};

/**
 * On the way from one pose to the next: an arc that lifts and then lands, a turn, and a size that
 * changes in proportion (so a glyph that shrinks tenfold does so evenly, not all at the end).
 */
export function travel(a: GlyphPose, b: GlyphPose, t: number, style: TravelStyle = {}): GlyphPose {
  const { turns = 1, lift = 1, ease = true } = style;
  const e = ease ? easeInOut(clamp01(t)) : clamp01(t);
  const distance = Math.hypot(b.x - a.x, b.y - a.y);
  const arc = -Math.sin(Math.PI * e) * Math.min(distance * 0.2, 160) * lift;
  return {
    x: lerp(a.x, b.x, e),
    y: lerp(a.y, b.y, e) + arc,
    height: Math.exp(lerp(Math.log(Math.max(a.height, 1)), Math.log(Math.max(b.height, 1)), e)),
    spin: lerp(a.spin, b.spin, e) + turns * Math.PI * 2 * e,
    roll: lerp(a.roll, b.roll, e),
    hidden: false,
    glow: lerp(a.glow, b.glow, e),
    glowX: lerp(a.glowX, b.glowX, e),
    glowY: lerp(a.glowY, b.glowY, e),
    glowRadius: lerp(a.glowRadius, b.glowRadius, e),
    shadow: lerp(a.shadow, b.shadow, e),
    paper: lerp(a.paper, b.paper, e),
    paperX: a.paper >= b.paper ? a.paperX : b.paperX,
    paperY: a.paper >= b.paper ? a.paperY : b.paperY,
  };
}
