import { easeInOut, easeOut, lerp, range, type GlyphPose } from "@/components/glyph/pose";

/* Scroll choreography of the opening, as fractions of the stage's scroll distance. */
export const T = {
  copyOut: [0.02, 0.1],
  fly: [0.05, 0.31],
  keysIn: [0.17, 0.22],
  press: [0.245, 0.27, 0.295],
  drop: [0.27, 0.3],
  /** The glass is in the slot: the flat mark stands in for it from here… */
  swap: 0.315,
  grow: [0.29, 0.41],
  keysOut: [0.38, 0.43],
  type: [0.43, 0.66],
  open: [0.68, 0.78],
  result: [0.72, 0.8],
  caption1: [0.32, 0.38, 0.6, 0.66],
  caption2: [0.74, 0.8],
  /** …until the answer is in. Then the glass leaves the slot for the rest of the page. */
  release: 0.86,
} as const;

/** Quick Bar geometry in its own units (FloatingPanelController): 600 wide, 62 tall, r 24. */
export const BAR = { width: 600, row: 62, radius: 24, slot: { x: 32, y: 31 }, glyph: 20 };

export type HeroLayout = {
  width: number;
  height: number;
  /** Hero glyph: centre (also the paper's origin) and height. */
  hero: { x: number; y: number; height: number };
  /** Quick Bar frame's top left and its unit. */
  bar: { x: number; y: number; u: number; width: number };
};

/** Clearance under the floating nav, in px. */
const NAV_CLEARANCE = 84;

/**
 * The glyph stands centred in the room between the nav and the caption row, as large as that
 * room allows. The caption's offsetTop ignores the scroll transform on the copy.
 */
export function measureHeroLayout(
  view: HTMLElement,
  frame: HTMLElement,
  caption: HTMLElement,
): HeroLayout {
  const box = view.getBoundingClientRect();
  const f = frame.getBoundingClientRect();
  const width = box.width;
  const height = box.height;
  const u = Math.min(1, f.width / BAR.width);
  const floor = caption.offsetTop - Math.min(28, height * 0.03);
  const room = Math.max(180, floor - NAV_CLEARANCE);
  return {
    width,
    height,
    hero: {
      x: width / 2,
      y: Math.round(NAV_CLEARANCE + room / 2),
      height: Math.round(Math.min(room * 0.92, width * 1.05, 660)),
    },
    bar: { x: f.left - box.left, y: f.top - box.top, u, width: f.width },
  };
}

/**
 * Where the glass is during the opening, in the stage's own coordinates: standing on the paper,
 * flying into the Quick Bar's slot in an arc, then held there (the flat mark shows) until the
 * answer is in.
 */
export function heroPose(v: number, layout: HeroLayout): GlyphPose {
  const f = easeInOut(range(v, T.fly));
  const { hero, bar } = layout;
  const slotX = bar.x + BAR.slot.x * bar.u;
  const slotY = bar.y + BAR.slot.y * bar.u;
  const slotH = BAR.glyph * bar.u;
  // An arc: the glyph lifts a little before it dives into the slot.
  const arc = Math.sin(f * Math.PI) * -layout.height * 0.07;
  const x = lerp(hero.x, slotX, f);
  const y = lerp(hero.y, slotY, f) + arc;
  // The glass keeps its size while the keys arrive, then dives into the slot.
  const height = lerp(hero.height, slotH, Math.pow(f, 1.8));
  const g = easeInOut(range(v, T.grow));
  const barCx = bar.x + lerp(BAR.row * bar.u, bar.width, g) / 2;
  const barCy = bar.y + BAR.row * bar.u * 0.5 + range(v, T.open) * 70 * bar.u;
  return {
    x,
    y,
    height,
    spin: f * Math.PI * 2,
    roll: 0,
    hidden: v >= T.swap && v < T.release,
    glowX: f < 1 ? x : barCx,
    glowY: f < 1 ? y : barCy,
    glowRadius: lerp(hero.height * 0.62, Math.max(slotH * 6, bar.width * 0.62 * g), easeOut(f)),
    // At rest the glass throws only a little light behind itself; its shadow carries the colour.
    glow: lerp(0.38, 0.85, easeOut(f)),
    shadow: 1,
    paper: 1 - range(v, T.copyOut),
    paperX: hero.x,
    paperY: hero.y,
  };
}
