/*
 * The ƒ's route through the home page. Each section is a stop: over a range of scroll positions
 * the section decides where the glass is (from its own timeline and the live position of the
 * things on it). Between two stops the glass travels, from where the last one left it to where
 * the next one wants it, both read at the current scroll, so it lands on things that are
 * themselves still moving.
 *
 *   hero        stands on the paper, flies into the Quick Bar's slot, waits for the answer
 *   answers     stands still in the middle; typed math passes behind it and comes out solved
 *   workbench   draws the Bode plot with the tip of its tail, then holds the −3 dB point
 *   inside      stands on the window being read, hopping to the next part's window
 *   statement   sits after the full stop of the fact on stage and hops to the next
 *   shortcuts   hops from key to key and presses them
 *   nav         rests in the nav's mark while the visitor reads the questions
 *   finale      drops onto the app icon's plate and becomes the icon
 *
 * Everything is read from the DOM (data-glyph and data-glyph-section attributes), so a section
 * that isn't on the page is simply skipped.
 */
import { T as HERO, heroPose, measureHeroLayout } from "@/components/hero/timeline";
import { HOP, focusAt as insideFocusAt } from "@/components/inside/timeline";
import { hopAt, pressAt } from "@/components/sections/shortcuts-timeline";
import { focusAt as statementFocusAt } from "@/components/statement/timeline";
import { MAG, T as WB, W, lengthAtX, magY } from "@/components/workbench/timeline";
import {
  clamp01,
  easeInOut,
  lerp,
  penAt,
  pose,
  range,
  standOn,
  travel,
  type GlyphPose,
  type TravelStyle,
} from "./pose";

type Stop = {
  name: string;
  /** Scroll positions (document px) over which this stop places the glass. */
  from: number;
  to: number;
  /** Where the glass is at scroll position `y`, at any `y` (a travel reads it ahead of time). */
  pose: (y: number) => GlyphPose;
  /** How the glass travels here from the previous stop. */
  arrive?: TravelStyle;
};

/** The glyph's share of its render's height (scalar-glyph-3d.png), for boxes sized to it. */
const GLYPH_IN_RENDER = 0.927;
/** The glyph's height and centre on the app icon's plate, as fractions of the plate's box. */
const ICON_GLYPH = { height: 0.568, x: 0.497, y: 0.509 };

const one = (selector: string) => document.querySelector<HTMLElement>(selector);
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];

function docBox(element: Element) {
  const rect = element.getBoundingClientRect();
  return { top: rect.top + window.scrollY, height: rect.height };
}

function centre(element: Element) {
  const r = element.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, width: r.width, height: r.height, r };
}

function shiftY(p: GlyphPose, dy: number): GlyphPose {
  return { ...p, y: p.y + dy, glowY: p.glowY + dy, paperY: p.paperY + dy };
}

export function createJourney() {
  let stops: Stop[] = [];

  function measure() {
    const vh = window.innerHeight;
    const next: Stop[] = [];
    /** A pinned section: its scroll progress, and the scroll position for a progress. */
    const pinned = (element: HTMLElement) => {
      const box = docBox(element);
      const span = Math.max(1, box.height - vh);
      return {
        progress: (y: number) => clamp01((y - box.top) / span),
        at: (p: number) => box.top + span * p,
        box,
      };
    };

    // Hero: the stage's own choreography, moved with the stage once it stops being pinned.
    const heroSection = one('[data-glyph-section="hero"]');
    const heroView = one('[data-glyph="hero-view"]');
    const heroBar = one('[data-glyph="hero-bar"]');
    const heroCaption = one('[data-glyph="hero-caption"]');
    if (heroSection && heroView && heroBar && heroCaption) {
      const stage = pinned(heroSection);
      const layout = measureHeroLayout(heroView, heroBar, heroCaption);
      next.push({
        name: "hero",
        from: -Infinity,
        to: stage.at(HERO.release),
        pose: (y) => {
          const p = heroPose(stage.progress(y), layout);
          return shiftY(p, heroView.getBoundingClientRect().top);
        },
      });
    }

    // Answers: standing over the seam, turning a little as the rows pass.
    const answers = one('[data-glyph-section="answers"]');
    const lens = one('[data-glyph="answers-lens"]');
    if (answers && lens) {
      const stage = pinned(answers);
      next.push({
        name: "answers",
        from: stage.at(0),
        to: stage.at(1),
        pose: (y) => {
          const c = centre(lens);
          const h = c.height * GLYPH_IN_RENDER;
          return pose(c.x, c.y, h, {
            spin: Math.sin(stage.progress(y) * Math.PI * 2) * 0.22,
            glow: 0.7,
            glowRadius: h * 0.85,
          });
        },
      });
    }

    // Workbench: a pen on the Bode plot.
    const workbench = one('[data-glyph-section="workbench"]');
    const plot = one('[data-glyph="wb-plot"]');
    const magnitude = document.querySelector<SVGPathElement>('[data-glyph="wb-magnitude"]');
    const marker = document.querySelector<SVGCircleElement>('[data-glyph="wb-marker"]');
    if (workbench && plot && magnitude && marker) {
      const stage = pinned(workbench);
      next.push({
        name: "workbench",
        from: stage.at(WB.land),
        to: stage.at(WB.leave),
        arrive: { turns: 1, lift: 1.2 },
        pose: (y) => {
          const v = stage.progress(y);
          const r = plot.getBoundingClientRect();
          const k = r.width / W;
          const h = Math.min(88, Math.max(36, MAG.height * k * 0.44));
          // Motion moves the marker with the cx property, so read where it is on screen.
          const m = marker.getBoundingClientRect();
          const markerX = (m.left + m.width / 2 - r.left) / k;
          let point: { x: number; y: number };
          if (v < WB.seek[1]) {
            const total = magnitude.getTotalLength();
            const drawn = range(v, WB.magnitude);
            const length =
              v <= WB.seek[0]
                ? drawn * total
                : lerp(total, lengthAtX(magnitude, markerX), easeInOut(range(v, WB.seek)));
            point = magnitude.getPointAtLength(length);
          } else {
            point = { x: markerX, y: magY(-3) };
          }
          return penAt(r.left + point.x * k, r.top + point.y * k, h, {
            roll: -0.06,
            glow: 0.32,
            glowRadius: h * 2.4,
          });
        },
      });
    }

    // What's inside: on the top edge of the window being read, hopping to the next one as the
    // line through the middle of the viewport crosses into the next part. The windows are drawn
    // once beside the list (wide screens) or above each part (phones): only the shown ones count.
    const inside = one('[data-glyph-section="inside"]');
    const byIndex = (a: HTMLElement, b: HTMLElement) =>
      Number(a.dataset.index) - Number(b.dataset.index);
    const tops = all('[data-glyph="in-top"]')
      .filter((top) => top.getClientRects().length > 0)
      .sort(byIndex);
    const parts = all("[data-in-entry]").sort(byIndex);
    if (inside && parts.length > 0 && tops.length === parts.length) {
      const boxes = parts.map(docBox);
      const bounds = boxes.slice(0, -1).map((box) => box.top + box.height);
      const last = boxes[boxes.length - 1]!;
      const span = vh * HOP;
      const onWindow = (k: number) => {
        const c = centre(tops[k]!);
        const h = Math.min(88, Math.max(46, window.innerWidth * 0.055));
        return standOn(c.x, c.y, h, { shadow: 0.85, glow: 0.32, glowRadius: h * 1.6 });
      };
      next.push({
        name: "inside",
        from: boxes[0]!.top - vh * 0.75,
        to: last.top + last.height - vh * 0.5,
        arrive: { turns: 1, lift: 1.2 },
        pose: (y) => {
          const focus = insideFocusAt(y + vh / 2, bounds, span);
          const i = Math.min(parts.length - 1, Math.floor(focus));
          const t = focus - i;
          if (t <= 0.0001 || i === parts.length - 1) return onWindow(i);
          if (t >= 0.9999) return onWindow(i + 1);
          return travel(onWindow(i), onWindow(i + 1), t, { turns: 1, lift: 1.4, ease: false });
        },
      });
    }

    // Statement: after the full stop of the fact on stage, hopping to the next one's as the
    // headlines roll over.
    const statement = one('[data-glyph-section="statement"]');
    const spots = all('[data-glyph="statement-spot"]');
    if (statement && spots.length > 1) {
      const stage = pinned(statement);
      const n = spots.length;
      const onSpot = (i: number) => {
        const r = spots[i]!.getBoundingClientRect();
        return standOn(r.left + r.width / 2, r.bottom, r.height, {
          glow: 0.4,
          glowRadius: r.height * 1.3,
        });
      };
      next.push({
        name: "statement",
        from: stage.at(0),
        to: stage.at(1),
        arrive: { turns: 1, lift: 1 },
        pose: (y) => {
          const focus = statementFocusAt(stage.progress(y), n);
          const i = Math.min(n - 2, Math.floor(focus));
          const t = focus - i;
          if (t <= 0.0001) return onSpot(i);
          if (t >= 0.9999) return onSpot(i + 1);
          return travel(onSpot(i), onSpot(i + 1), t, { turns: 1, lift: 1.5, ease: false });
        },
      });
    }

    // Shortcuts: from key to key.
    const shortcuts = one('[data-glyph-section="shortcuts"]');
    const combos = all('[data-glyph="sc-keys"]');
    if (shortcuts && combos.length) {
      const stage = pinned(shortcuts);
      const onCombo = (i: number, v: number) => {
        const r = combos[i]!.getBoundingClientRect();
        const h = r.height * 1.75;
        // Down with the keys (Keycap presses by 0.12em of its 2.5em height).
        const sink = pressAt(i, v) * r.height * 0.048;
        return standOn(r.left + r.width / 2, r.top + sink + h * 0.02, h, {
          glow: 0.4,
          glowRadius: h * 1.4,
        });
      };
      next.push({
        name: "shortcuts",
        from: stage.at(0),
        to: stage.at(1),
        pose: (y) => {
          const v = stage.progress(y);
          const hop = hopAt(v);
          if (hop.from === hop.to) return onCombo(hop.from, v);
          return travel(onCombo(hop.from, v), onCombo(hop.to, v), hop.t, { turns: 1, lift: 1.8 });
        },
      });

      // Nav: resting in the mark, which stands in for it, until the finale.
      const mark = one('[data-glyph="nav-mark"]');
      const finale = one('[data-glyph-section="finale"]');
      if (mark && finale) {
        next.push({
          name: "nav",
          from: stage.at(1) + vh * 0.7,
          to: docBox(finale).top - vh * 0.85,
          arrive: { turns: 1, lift: 0.6 },
          pose: () => {
            const c = centre(mark);
            return pose(c.x, c.y, c.height, { hidden: true, shadow: 0 });
          },
        });
      }
    }

    // Finale: on the plate, as the icon.
    const plate = one('[data-glyph="finale-plate"]');
    if (plate) {
      const maxScroll = document.documentElement.scrollHeight - vh;
      const box = docBox(plate);
      const landed = Math.min(box.top + box.height / 2 - vh * 0.45, maxScroll - 2);
      next.push({
        name: "finale",
        from: landed,
        to: Infinity,
        arrive: { turns: 1, lift: 0.3 },
        pose: () => {
          const { r } = centre(plate);
          return pose(
            r.left + r.width * ICON_GLYPH.x,
            r.top + r.height * ICON_GLYPH.y,
            r.height * ICON_GLYPH.height,
            { shadow: 0.9 },
          );
        },
      });
    }

    // Keep the ranges in order: where two overlap (a short page, a tall viewport), they meet
    // halfway and the glass goes straight from one to the next.
    for (let i = 1; i < next.length; i++) {
      const prev = next[i - 1]!;
      const stop = next[i]!;
      if (stop.from < prev.to) {
        const mid = (stop.from + prev.to) / 2;
        prev.to = Math.max(prev.from, mid);
        stop.from = Math.max(prev.to, Math.min(stop.to, mid));
      }
    }
    stops = next;
  }

  /** Where the glass is at scroll position `y`, or null if there is nowhere for it. */
  function poseAt(y: number): GlyphPose | null {
    if (!stops.length) return null;
    for (let i = 0; i < stops.length; i++) {
      const stop = stops[i]!;
      if (y < stop.from) {
        const prev = stops[i - 1];
        if (!prev) return stop.pose(y);
        const t = (y - prev.to) / Math.max(1, stop.from - prev.to);
        return travel(prev.pose(y), stop.pose(y), t, stop.arrive);
      }
      if (y <= stop.to) return stop.pose(y);
    }
    return stops[stops.length - 1]!.pose(y);
  }

  return { measure, poseAt };
}
