import "server-only";
import katex from "katex";

/**
 * Typesets LaTeX on the server. The output carries both HTML (for display) and MathML (for
 * assistive technology), so math stays accessible without client JavaScript.
 */
export function renderMath(latex: string, options: { display?: boolean } = {}): string {
  return katex.renderToString(latex, {
    displayMode: options.display ?? false,
    output: "htmlAndMathml",
    throwOnError: true,
    strict: "error",
    trust: false,
  });
}
