import { EXAMPLE_GROUPS } from "@/lib/examples";
import { renderMath } from "@/lib/katex";
import { AnswerRows, type Answer } from "./AnswerRows";

/*
 * README "What You Can Type": inputs as typed, results as Scalar's engine returns them.
 * Three rows that slide past each other; the math is typeset here, on the server.
 */
const ROWS: string[][] = [
  [
    "2x^2 + 3x = 5",
    "d/dx ln(x^2 + 1)",
    "10k || 10k",
    "factor x^3 - 1",
    "int_0^pi sin(x) dx",
    "255 to hex",
  ],
  [
    "3+4j to polar",
    "[[1,2],[3,4]]^-1",
    "lim x->0 sin(x)/x",
    "laplace e^(-2t)",
    "x + y = 5, x - y = 1",
    "10 to db",
  ],
  [
    "partfrac 1/(s*(s+1))",
    "cos(x) = x",
    "eigen [[2,1],[1,2]]",
    "L^-1{1/(s+100)}",
    "100 rad/s to Hz",
    "det [[1,2],[3,4]]",
  ],
];

const EXAMPLES = new Map(
  EXAMPLE_GROUPS.flatMap((group) => group.examples).map((example) => [example.input, example]),
);

export function AnswerSection() {
  const rows: Answer[][] = ROWS.map((row) =>
    row.map((input) => {
      const example = EXAMPLES.get(input);
      if (!example) throw new Error(`Unknown example: ${input}`);
      return {
        input,
        html: renderMath(`\\displaystyle ${example.result}`),
        secondary: example.secondary,
      };
    }),
  );
  return <AnswerRows rows={rows} />;
}
