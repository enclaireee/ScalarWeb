import Image from "next/image";
import type { ReactNode } from "react";
import { MathText } from "@/components/math/MathText";
import { Icon, type IconName } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { MiniKeycap } from "@/components/ui/MiniKeycap";
import { Raised } from "@/components/ui/Raised";
import { Well } from "@/components/ui/Well";
import bodeQuickPlot from "@/assets/screenshots/bode-quick-plot.png";
import settingsShowcase from "@/assets/screenshots/settings-showcase.png";
import workbenchHistory from "@/assets/screenshots/workbench-history.png";
import workbenchInspector from "@/assets/screenshots/workbench-inspector.png";
import workbenchShowcase from "@/assets/screenshots/workbench-showcase.png";
import { ScreenshotFrame } from "./ScreenshotFrame";
import { WorkbenchMock } from "./WorkbenchMock";

/* Copy follows README.md ("Features") and the welcome tour. */

const HALF_SIZES = "(min-width: 1024px) 640px, (min-width: 640px) 90vw, 100vw";

/** Conventions the welcome tour offers (OnboardingModel.Discipline). */
const DISCIPLINES = [
  {
    title: "Electrical Engineering",
    summary: "j notation, SI prefixes, ∥ operator",
    lines: ["Z = 3 + 4j", "R = 4.7\\,\\text{k}"],
  },
  {
    title: "Mathematics",
    summary: "i notation, plain decimals",
    lines: ["z = 3 + 4i", "R = 4700"],
  },
  {
    title: "Science & Physics",
    summary: "i notation, scientific notation",
    lines: ["z = 3 + 4i", "R = 4.7 \\times 10^{3}"],
  },
];

export function Features() {
  return (
    <section
      id="features"
      aria-labelledby="features-title"
      className="scroll-mt-16 px-5 py-24 sm:px-8 sm:py-32"
    >
      <header className="mx-auto max-w-[680px] text-center">
        <p data-reveal className="text-[14px] font-semibold text-accent-text">
          Features
        </p>
        <h2
          id="features-title"
          data-reveal
          style={{ "--i": 1 }}
          className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.025em] text-ink sm:text-[40px]"
        >
          From a quick answer to a full workbench
        </h2>
        <p data-reveal style={{ "--i": 2 }} className="mt-4 text-[17px] leading-relaxed text-ink-2">
          Start in the Quick Bar. When one line isn’t enough, the Workbench is a scratchpad for
          longer problems, with variables, plots and history that stay live.
        </p>
      </header>

      <div className="mx-auto mt-20 max-w-[1120px] space-y-28 sm:mt-24 sm:space-y-36">
        {/* Quick Mode */}
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <FeatureCopy
            className="lg:col-span-5"
            icon="option"
            keys={["⌥", "Space"]}
            title="Quick Mode"
            lead="A floating Spotlight-style math bar that stays out of your way until you need it."
            points={[
              "A live “Interpreted as” preview, typeset as you type, with automatic bracket balancing.",
              "Exact answers beside decimals, polar phasors (∠), decibels, and hex, bin and oct.",
              "Context-aware action pills on ⌘1 to ⌘3, so you can act on a result without retyping it.",
              "Inline 2D and Bode plots, with automatic −3 dB cutoff markers.",
            ]}
          />
          <ScreenshotFrame
            className="lg:col-span-7"
            src={bodeQuickPlot}
            alt="Scalar Quick Mode showing an RC filter transfer function with an inline Bode magnitude and phase plot"
            sizes={HALF_SIZES}
          />
        </div>

        {/* Workbench */}
        <div>
          <FeatureCopy
            className="mx-auto max-w-[640px] text-center [&_.feature-head]:justify-center"
            icon="scratchpad"
            keys={["⌘", "↩"]}
            title="The Workbench"
            lead="Press ⌘ ↩ at any time to expand Quick Mode into a full engineering scratchpad."
          >
            <p className="mt-3 text-[16px] leading-relaxed text-ink-2">
              Organize calculations across sheets (⌘ T) with cascading variables like{" "}
              <code className="text-[14px] text-ink">R = 4.7k</code>, custom functions like{" "}
              <code className="text-[14px] text-ink">H(s) = …</code> and{" "}
              <code className="text-[14px] text-ink"># comments</code>. Change one value at the top
              and every line that depends on it updates live.
            </p>
          </FeatureCopy>
          <ScreenshotFrame
            className="mt-12 sm:mt-14"
            src={workbenchShowcase}
            alt="Scalar Comprehensive Workbench showing History drawer, RC Filter scratchpad, interactive Bode plot, and Result Inspector"
            sizes="(min-width: 1180px) 1120px, 100vw"
          />
        </div>

        {/* Plotter */}
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div data-reveal className="lg:order-2 lg:col-span-5">
            <FeatureCopy
              icon="waveform"
              title="Interactive plotter"
              lead="2D Cartesian plots with root and extrema detection, Bode plots with magnitude, phase, cutoff frequency and stability margins, and s-plane pole-zero maps."
              points={[
                "Smooth pan, zoom and crosshair readouts, drawn at 120fps.",
                "Cutoffs are marked for you, like this RC filter’s −3 dB point at 339 Hz.",
              ]}
              reveal={false}
            />
          </div>
          <div data-reveal style={{ "--i": 1 }} className="lg:order-1 lg:col-span-7">
            <WorkbenchMock className="mx-auto max-w-[560px]" />
          </div>
        </div>

        {/* Inspector and History */}
        <div className="grid gap-6 md:grid-cols-2">
          <PanelCard
            icon="inspector"
            title="Result Inspector"
            text="Click any line to explore alternate forms, exact and decimal values, derivatives, poles and zeros, partial fractions and inverse Laplace transforms."
            image={
              <Image
                src={workbenchInspector}
                alt="The Result Inspector showing the exact form, decimal value, derivative and time constant of an RC filter’s cutoff frequency"
                fill
                sizes="(min-width: 768px) 320px, 80vw"
                className="object-cover object-top-left"
              />
            }
          />
          <PanelCard
            index={1}
            icon="history"
            title="Searchable history"
            text="Filter, revisit or pin past calculations in one click."
            image={
              <Image
                src={workbenchHistory}
                alt="The history drawer listing recent calculations, each with its result"
                fill
                sizes="(min-width: 768px) 320px, 80vw"
                className="object-cover object-top-left"
              />
            }
          />
        </div>

        {/* Settings and conventions */}
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <FeatureCopy
            className="lg:col-span-5"
            icon="sliders"
            keys={["⌘", ","]}
            title="Tailored to how you work"
            lead="Configure Scalar through native macOS Settings so it matches your conventions."
            points={[
              "RAD or DEG, and j (EE) or i (Math), from Settings or right in the Quick Bar.",
              "Auto, Fixed, Scientific or Engineering number formatting, with control over significant digits.",
              "SI prefixes (4.7k, 100n, 22p, 2.4G), parallel operators (|| or //) and numeric fallback for transcendental equations.",
              "Your own global shortcut, Liquid Glass translucency, Dock icon visibility and automatic updates.",
            ]}
          />
          <ScreenshotFrame
            className="mx-auto w-full max-w-[600px] lg:col-span-7"
            src={settingsShowcase}
            alt="Scalar native macOS Settings window showing Math and EE preferences"
            sizes={HALF_SIZES}
          />
        </div>

        <div>
          <p data-reveal className="text-center text-[15px] text-ink-2">
            The welcome tour starts you from the conventions of your field.
          </p>
          <ul className="mx-auto mt-6 grid max-w-[760px] gap-4 sm:grid-cols-3">
            {DISCIPLINES.map((discipline, index) => (
              <Raised
                as="li"
                elevation="low"
                key={discipline.title}
                data-reveal
                style={{ "--i": index }}
                className="rounded-[14px] p-3"
              >
                <Well className="flex min-h-[74px] flex-col justify-center gap-1.5 rounded-[8px] px-3 text-[15px] text-ink">
                  {discipline.lines.map((latex) => (
                    <MathText key={latex} latex={latex} />
                  ))}
                </Well>
                <p className="mt-3 text-[14px] font-semibold text-ink">{discipline.title}</p>
                <p className="mt-0.5 text-[12.5px] text-ink-2">{discipline.summary}</p>
              </Raised>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

type FeatureCopyProps = {
  icon: IconName;
  title: string;
  lead: string;
  keys?: string[];
  points?: string[];
  children?: ReactNode;
  className?: string;
  /** Reveal on scroll by itself; off when a parent reveals it. */
  reveal?: boolean;
};

function FeatureCopy({
  icon,
  title,
  lead,
  keys,
  points,
  children,
  className = "",
  reveal = true,
}: FeatureCopyProps) {
  return (
    <div data-reveal={reveal ? "" : undefined} className={className}>
      <div className="feature-head flex items-center gap-3">
        <IconTile name={icon} size={36} />
        {keys ? (
          <span className="flex items-center gap-1" aria-label={`Shortcut: ${keys.join(" ")}`}>
            {keys.map((key) => (
              <MiniKeycap key={key}>{key}</MiniKeycap>
            ))}
          </span>
        ) : null}
      </div>
      <h3 className="mt-5 text-[24px] leading-tight font-semibold tracking-[-0.02em] text-ink sm:text-[28px]">
        {title}
      </h3>
      <p className="mt-3 text-[16.5px] leading-relaxed text-ink-2">{lead}</p>
      {children}
      {points ? (
        <ul className="mt-6 space-y-3">
          {points.map((point) => (
            <li key={point} className="flex gap-3 text-[15px] leading-snug text-ink-2">
              <Icon
                name="check"
                size={16}
                strokeWidth={2}
                className="mt-0.5 shrink-0 text-accent"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

type PanelCardProps = {
  icon: IconName;
  title: string;
  text: string;
  image: ReactNode;
  index?: number;
};

/** A feature told through one panel of the Workbench, cropped from the README screenshot. */
function PanelCard({ icon, title, text, image, index = 0 }: PanelCardProps) {
  return (
    <Raised
      data-reveal
      style={{ "--i": index }}
      className="flex flex-col overflow-hidden rounded-[22px] sm:flex-row"
    >
      <div className="p-7 sm:w-1/2 sm:p-8">
        <IconTile name={icon} size={36} />
        <h3 className="mt-5 text-[21px] leading-tight font-semibold tracking-[-0.02em] text-ink">
          {title}
        </h3>
        <p className="mt-2.5 text-[15px] leading-relaxed text-ink-2">{text}</p>
      </div>
      <div className="relative mx-7 h-[300px] overflow-hidden rounded-t-[12px] border-[0.5px] border-b-0 border-hairline [mask-image:linear-gradient(to_bottom,#000_72%,transparent)] sm:mx-0 sm:mt-8 sm:h-auto sm:min-h-[380px] sm:w-1/2 sm:rounded-tr-none sm:border-r-0">
        {image}
      </div>
    </Raised>
  );
}
