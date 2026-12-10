import type { IconName } from "@/components/ui/Icon";

/*
 * Examples shown on the site.
 *
 * Inputs and descriptions come from the "What You Can Type" tables in README.md. Results are
 * either stated in README.md / docs/images, or are the exact LaTeX that Scalar's own engine
 * (Engine/, built from source with USE_GIAC=0 as the release workflow does) returns for the
 * canonical expression the parser produces (ScalarCoreTests/MathParserTests.swift).
 * Nothing here is computed by the website.
 */

export type QuickPill = {
  title: string;
  icon: IconName;
  /** ⌘ number, when the pill has a keyboard shortcut in the Quick Bar. */
  shortcut?: number;
};

export type QuickBarExample = {
  id: string;
  /** Chip label, as in the welcome tour's live Quick Bar demo. */
  title: string;
  input: string;
  /** "Interpreted as" preview, typeset. */
  interpreted?: string;
  result: string;
  secondary?: string;
  /**
   * Context pills from MathParser.buildQuickActions and QuickModeView.contextualPills:
   * a Plot/Bode toggle when the engine returns a plot hint, then the parser's actions.
   */
  pills: QuickPill[];
};

export const QUICK_BAR_EXAMPLES: QuickBarExample[] = [
  {
    id: "solve",
    title: "Solve",
    input: "2x^2 - 6x + 3 = 0",
    interpreted: "\\text{solve}\\;\\; 2x^{2} - 6x + 3 = 0",
    // docs/images/hero-quick-mode.png and the welcome tour's specimen.
    result: "x = \\frac{3 \\pm \\sqrt{3}}{2}",
    secondary: "≈ 2.3660, 0.6340",
    pills: [{ title: "Plot", icon: "chart", shortcut: 1 }],
  },
  {
    id: "parallel",
    title: "Parallel",
    input: "10k || 10k",
    interpreted: "10\\,\\text{k} \\parallel 10\\,\\text{k}",
    // README: "Parallel resistance / impedance (5k)".
    result: "5\\,\\text{k}",
    pills: [],
  },
  {
    id: "derivative",
    title: "Derivative",
    input: "d/dx ln(x^2 + 1)",
    interpreted: "\\frac{d}{dx}\\, \\ln\\left(x^{2} + 1\\right)",
    result: "\\frac{2x}{x^{2} + 1}",
    pills: [{ title: "Plot", icon: "chart" }],
  },
  {
    id: "integral",
    title: "Integral",
    input: "int_0^pi sin(x) dx",
    interpreted: "\\int_{0}^{\\pi} \\sin\\left(x\\right)\\,dx",
    // README: "Definite integration (2)".
    result: "2",
    pills: [],
  },
  {
    id: "phasor",
    title: "Phasor",
    input: "3+4j to polar",
    interpreted: "3 + 4j \\to \\text{polar}",
    // README: "5 ∠ 53.13°". dB from the engine's polar.db via ScalarNumberFormatter.formatDB.
    result: "5 \\angle 53.13^{\\circ}",
    secondary: "13.98 dB",
    pills: [],
  },
  {
    id: "matrix",
    title: "Matrix",
    input: "[[1,2],[3,4]]^-1",
    interpreted: "\\begin{bmatrix}1 & 2 \\\\ 3 & 4\\end{bmatrix}^{-1}",
    result: "\\begin{bmatrix}-2 & 1 \\\\ \\frac{3}{2} & -\\frac{1}{2}\\end{bmatrix}",
    pills: [],
  },
  {
    id: "transfer",
    title: "Transfer fn",
    input: "1/(1 + s/1000)",
    result: "\\frac{1}{\\frac{s}{1000} + 1}",
    pills: [
      { title: "Bode", icon: "waveform" },
      { title: "Pole-Zero", icon: "scope", shortcut: 2 },
      { title: "L⁻¹", icon: "uturn", shortcut: 3 },
    ],
  },
];

export type TypeExample = {
  input: string;
  result: string;
  secondary?: string;
  /** What Scalar does, from the README table. */
  description: string;
};

export type ExampleGroup = {
  id: string;
  title: string;
  examples: TypeExample[];
};

export const EXAMPLE_GROUPS: ExampleGroup[] = [
  {
    id: "algebra",
    title: "Everyday & Algebra",
    examples: [
      {
        input: "2x^2 + 3x = 5",
        result: "\\left[1, -\\frac{5}{2}\\right]",
        description: "Solves equations automatically",
      },
      {
        input: "x + y = 5, x - y = 1",
        result: "\\left[x = 3, y = 2\\right]",
        description: "Solves simultaneous systems of equations",
      },
      {
        input: "factor x^3 - 1",
        result: "\\left(x - 1\\right)\\left(x^{2} + x + 1\\right)",
        description: "Factors polynomials symbolically",
      },
      {
        input: "partfrac 1/(s*(s+1))",
        result: "-\\frac{1}{s + 1} + \\frac{1}{s}",
        description: "Computes partial fraction decompositions",
      },
    ],
  },
  {
    id: "calculus",
    title: "Calculus",
    examples: [
      {
        input: "d/dx ln(x^2 + 1)",
        result: "\\frac{2x}{x^{2} + 1}",
        description: "Symbolic differentiation (d2/dx2 for higher order)",
      },
      {
        input: "int x^2 sin(x) dx",
        result:
          "-x^{2} \\cdot \\cos\\left(x\\right) + 2\\left(x \\cdot \\sin\\left(x\\right) + \\cos\\left(x\\right)\\right)",
        description: "Indefinite symbolic integration",
      },
      {
        input: "int_0^pi sin(x) dx",
        result: "2",
        description: "Definite integration",
      },
      {
        input: "lim x->0 sin(x)/x",
        result: "1",
        description: "Symbolic limits",
      },
      {
        input: "cos(x) = x",
        result: "\\left[0.7390851332\\right]",
        description: "Falls back to high-precision numeric roots",
      },
    ],
  },
  {
    id: "linear-algebra",
    title: "Linear Algebra",
    examples: [
      {
        input: "[[1,2],[3,4]]^-1",
        result: "\\begin{bmatrix}-2 & 1 \\\\ \\frac{3}{2} & -\\frac{1}{2}\\end{bmatrix}",
        description: "Matrix inverse",
      },
      {
        input: "det [[1,2],[3,4]]",
        result: "-2",
        description: "Determinant",
      },
      {
        input: "eigen [[2,1],[1,2]]",
        result: "\\left[3, 1\\right]",
        description: "Eigenvalues",
      },
      {
        input: "rref [[1,2,3],[4,5,6]]",
        result: "\\begin{bmatrix}1 & 0 & -1 \\\\ 0 & 1 & 2\\end{bmatrix}",
        description: "Reduced row echelon form",
      },
    ],
  },
  {
    id: "ee",
    title: "EE & Controls",
    examples: [
      {
        input: "10k || 10k",
        result: "5\\,\\text{k}",
        description: "Parallel resistance and impedance",
      },
      {
        input: "3+4j to polar",
        result: "5 \\angle 53.13^{\\circ}",
        secondary: "13.98 dB",
        description: "Complex arithmetic with magnitude, phase and dB",
      },
      {
        input: "5@30deg",
        result: "5\\left(\\frac{j}{2} + \\frac{\\sqrt{3}}{2}\\right)",
        description: "Phasors in polar form (5 ∠ 30° works too)",
      },
      {
        input: "1/(2*pi*4.7k*100n)",
        result: "\\frac{50000}{47\\pi}",
        description: "SI prefixes: k, M, G, m, u, n, p",
      },
      {
        input: "laplace e^(-2t)",
        result: "\\frac{1}{s + 2}",
        description: "Laplace transforms",
      },
      {
        input: "L^-1{1/(s+100)}",
        result: "e^{-100t}",
        description: "Inverse Laplace transforms",
      },
      {
        input: "1/(1 + s/1000)",
        result: "\\frac{1}{\\frac{s}{1000} + 1}",
        description: "Transfer functions, with one-click Bode and pole-zero plots",
      },
    ],
  },
  {
    id: "conversions",
    title: "Conversions",
    examples: [
      {
        input: "10 to db",
        result: "20",
        description: "Voltage decibels, 20·log10",
      },
      {
        input: "100 to db10",
        result: "20",
        description: "Power decibels, 10·log10",
      },
      {
        input: "255 to hex",
        result: "\\mathtt{0xFF}",
        description: "Hexadecimal, binary, octal and decimal",
      },
      {
        input: "0xFF to bin",
        result: "\\mathtt{0b11111111}",
        description: "Programmer bases in either direction",
      },
      {
        input: "100 rad/s to Hz",
        result: "\\frac{50}{\\pi}",
        description: "Engineering and physical units",
      },
    ],
  },
];

/** README: "Keyboard Shortcuts". */
export const SHORTCUTS: { keys: string[]; action: string; note?: string }[] = [
  { keys: ["⌥", "Space"], action: "Open or close Quick Mode from anywhere", note: "Customizable" },
  { keys: ["⌘", "↩"], action: "Switch between Quick Mode and the Workbench" },
  { keys: ["Esc"], action: "Dismiss Quick Mode" },
  { keys: ["⌘", "1 – 3"], action: "Run the suggested action pills" },
  { keys: ["⌘", "C"], action: "Copy the plain result" },
  { keys: ["⌘", "⇧", "C"], action: "Copy the LaTeX formula" },
  { keys: ["⌘", "⌥", "C"], action: "Copy the decimal approximation" },
  { keys: ["⌘", "T"], action: "New Scratchpad sheet", note: "Workbench" },
  { keys: ["⌘", ","], action: "Open Settings" },
];
