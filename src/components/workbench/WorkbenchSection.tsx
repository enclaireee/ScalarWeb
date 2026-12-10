import { renderMath } from "@/lib/katex";
import { WorkbenchStage, type Edit } from "./WorkbenchStage";

/*
 * The welcome tour's RC filter (OnboardingSteps.swift): R = 4.7k, C = 100n,
 * fc = 1/(2πRC) ≈ 338.6 Hz. The page then edits R the way a person would, and every line that
 * depends on it follows, as the Workbench's cascading variables do.
 */
const C = 100e-9;
const RESISTORS = [
  { input: "4.7k", latex: "4.7\\,\\text{k}", ohms: 4.7e3 },
  { input: "10k", latex: "10\\,\\text{k}", ohms: 10e3 },
  { input: "2.2k", latex: "2.2\\,\\text{k}", ohms: 2.2e3 },
];

export function WorkbenchSection() {
  const edits: Edit[] = RESISTORS.map((r) => {
    const fc = 1 / (2 * Math.PI * r.ohms * C);
    return {
      input: r.input,
      resultHtml: renderMath(r.latex),
      fc,
      fcHtml: renderMath(`\\approx ${fc.toFixed(1)}\\,\\text{Hz}`),
    };
  });
  return <WorkbenchStage edits={edits} capacitorHtml={renderMath("100\\,\\text{n}")} />;
}
