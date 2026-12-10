import { renderMath } from "@/lib/katex";

type MathTextProps = {
  latex: string;
  display?: boolean;
  className?: string;
};

/** Math typeset with KaTeX on the server. Never shows math as plain text. */
export function MathText({ latex, display = false, className = "" }: MathTextProps) {
  const Tag = display ? "div" : "span";
  return (
    <Tag
      className={`${display ? "math-block" : ""} ${className}`}
      // KaTeX output is generated at render time from literal strings in this repo.
      dangerouslySetInnerHTML={{ __html: renderMath(latex, { display }) }}
    />
  );
}
