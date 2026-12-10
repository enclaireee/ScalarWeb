import type { CSSProperties, ReactNode } from "react";
import { AppIcon } from "@/components/brand/AppIcon";
import { Icon } from "@/components/ui/Icon";
import { Keycap } from "@/components/ui/Keycap";

/*
 * README.md, "Installation & Updates", plus the one step the README leaves out: releases are
 * signed ad hoc (release.yml, CODE_SIGN_IDENTITY "-") and not notarized, so Gatekeeper blocks
 * the first launch until you choose Open Anyway (CHANGELOG.md mentions it too).
 */
export function InstallSteps() {
  return (
    <ol className="grid gap-x-10 gap-y-14 lg:grid-cols-3">
      <Step number={1} title="Drag to Applications" illustration={<DragIllustration />}>
        Open the disk image and drag Scalar into your Applications folder.
      </Step>

      <Step number={2} title="Allow it once" illustration={<GatekeeperIllustration />}>
        <p>
          Releases are signed ad hoc by Scalar’s open-source build, not notarized, so macOS blocks
          the first launch.
        </p>
        <p className="mt-3">
          In{" "}
          <strong className="font-semibold text-ink">
            System Settings → Privacy &amp; Security
          </strong>
          , click <strong className="font-semibold text-ink">Open Anyway</strong> next to Scalar.
          You can{" "}
          <a href="#verify" className="font-medium text-accent-text hover:underline">
            check the SHA-256
          </a>{" "}
          first.
        </p>
      </Step>

      <Step number={3} title="Press ⌥ Space" illustration={<ShortcutIllustration />}>
        A short welcome tour lets you try the Quick Bar and set your conventions. Then ⌥ Space works
        from any app.
      </Step>
    </ol>
  );
}

type StepProps = {
  number: number;
  title: string;
  illustration: ReactNode;
  children: ReactNode;
};

function Step({ number, title, illustration, children }: StepProps) {
  return (
    <li data-reveal style={{ "--i": number - 1 } as CSSProperties}>
      <div
        aria-hidden="true"
        className="flex h-[150px] items-center justify-center border-b border-line"
      >
        {illustration}
      </div>
      <div className="pt-6">
        <h3 className="flex items-center gap-3 text-[18px] font-semibold tracking-[-0.015em] text-ink">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-[13px] font-semibold text-canvas">
            {number}
          </span>
          {title}
        </h3>
        <div className="mt-3 text-[15px] leading-relaxed text-ink-2">{children}</div>
      </div>
    </li>
  );
}

function DragIllustration() {
  return (
    <div className="flex items-center gap-6">
      <div className="flex flex-col items-center gap-2">
        <AppIcon size={64} />
        <span className="font-system text-[11px] font-medium text-ink-2">Scalar</span>
      </div>
      <Icon name="arrowRight" size={20} className="text-ink-3" />
      <div className="flex flex-col items-center gap-2">
        <svg width="64" height="64" viewBox="0 0 58 58" className="text-ink-3">
          <path
            d="M7 15a4 4 0 0 1 4-4h11.5a4 4 0 0 1 2.9 1.25L28 15h19a4 4 0 0 1 4 4v3H7z"
            fill="currentColor"
            opacity="0.55"
          />
          <rect x="7" y="19" width="44" height="30" rx="4" fill="currentColor" opacity="0.8" />
        </svg>
        <span className="font-system text-[11px] font-medium text-ink-2">Applications</span>
      </div>
    </div>
  );
}

function GatekeeperIllustration() {
  return (
    <div className="glass relative w-[256px] rounded-[16px] p-3 font-system">
      <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink">
        <Icon name="shield" size={13} className="text-accent-text" />
        Privacy &amp; Security
      </p>
      <div className="mt-2.5 flex items-center justify-between gap-3 rounded-[10px] bg-sunken px-2.5 py-2">
        <span className="text-[11px] leading-snug text-ink-2">“Scalar” was blocked…</span>
        <span className="shrink-0 rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-canvas">
          Open Anyway
        </span>
      </div>
    </div>
  );
}

function ShortcutIllustration() {
  return (
    <span className="flex items-center gap-2">
      <Keycap size={16}>⌥</Keycap>
      <Keycap size={16} span={2.6}>
        Space
      </Keycap>
    </span>
  );
}
