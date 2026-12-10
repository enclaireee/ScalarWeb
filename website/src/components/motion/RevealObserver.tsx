"use client";

import { useEffect } from "react";

/**
 * Reveals every `[data-reveal]` element once, the first time it scrolls into view (fade and an
 * 8px rise, staggered with `--i`; see globals.css). Elements stay visible without JavaScript,
 * because the hidden state only applies under `html.js`.
 */
export function RevealObserver() {
  useEffect(() => {
    const seen = new WeakSet<Element>();
    const intersection = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-revealed", "");
          intersection.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    const watch = (root: ParentNode) => {
      root.querySelectorAll("[data-reveal]:not([data-revealed])").forEach((element) => {
        if (seen.has(element)) return;
        seen.add(element);
        intersection.observe(element);
      });
    };

    watch(document);
    // Pages kept by client navigation mount later; pick up their elements too.
    const mutations = new MutationObserver(() => watch(document));
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      intersection.disconnect();
      mutations.disconnect();
    };
  }, []);

  return null;
}
