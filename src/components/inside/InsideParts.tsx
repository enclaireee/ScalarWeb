"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ChapterText, Window, windowVars, type Chapter, type Hot } from "./parts";

type Props = { chapters: Chapter[]; title: string; intro: string };

/*
 * "What's inside", as a parts list. The page scrolls normally: on the left the visitor reads the
 * app's parts one after another, each with its keys, one sentence and a few numbered notes; on
 * the right a drawing of that part's real window stays in view, the notes numbered on it like the
 * balloons on an engineering drawing. The window changes as the line through the middle of the
 * viewport crosses into the next part, and the glass ƒ (GlyphConductor) hops to its top edge.
 * Pointing at a note lights its number on the window, and the other way round.
 *
 * On phones, with Reduce Motion and without JavaScript, CSS shows the same list with each window
 * above its part instead, and nothing stays in place.
 */
export function InsideParts({ chapters, title, intro }: Props) {
  const listRef = useRef<HTMLOListElement>(null);
  const [current, setCurrent] = useState(0);
  const [hot, setHot] = useState<Hot>(null);

  // The part crossing the middle of the viewport is the one on the drawing.
  useEffect(() => {
    const entries = listRef.current?.querySelectorAll<HTMLElement>("[data-in-entry]");
    if (!entries?.length) return;
    const observer = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          if (record.isIntersecting) setCurrent(Number(record.target.getAttribute("data-index")));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    entries.forEach((entry) => observer.observe(entry));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="features"
      aria-labelledby="features-title"
      data-glyph-section="inside"
      className="in-section px-6 py-28 sm:py-40"
    >
      <div className="in-parts mx-auto max-w-[1180px]">
        <div>
          <header className="in-head">
            <h2
              id="features-title"
              data-reveal
              className="text-[clamp(44px,6vw,84px)] leading-[0.96] font-semibold tracking-[-0.04em] text-ink"
            >
              {title}
            </h2>
            <p
              data-reveal
              style={{ "--i": 1 } as CSSProperties}
              className="mt-6 max-w-[40ch] text-[17px] leading-relaxed text-ink-2 sm:text-[19px]"
            >
              {intro}
            </p>
          </header>
          <ol ref={listRef} className="in-entries">
            {chapters.map((chapter, index) => (
              <li
                key={chapter.id}
                data-in-entry=""
                data-index={index}
                data-current={index === current ? "" : undefined}
                className="in-entry"
              >
                <div aria-hidden="true" className="in-figure" data-reveal>
                  <div className="in-window" style={windowVars(chapter.image)}>
                    <Window
                      chapter={chapter}
                      sizes="92vw"
                      glyphIndex={index}
                      hot={hot}
                      onHot={setHot}
                    />
                  </div>
                </div>
                <div data-reveal>
                  <ChapterText
                    chapter={chapter}
                    headingId={`inside-${chapter.id}`}
                    hot={hot}
                    onHot={setHot}
                  />
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div aria-hidden="true" className="in-board">
          <div className="in-board-view">
            <div className="in-paper" />
            <div className="in-drawing">
              {chapters.map((chapter, index) => (
                <div
                  key={chapter.id}
                  data-current={index === current ? "" : undefined}
                  className="in-plate in-window"
                  style={windowVars(chapter.image)}
                >
                  <Window
                    chapter={chapter}
                    sizes="(min-width: 1024px) 660px, 1px"
                    glyphIndex={index}
                    hot={hot}
                    onHot={setHot}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
