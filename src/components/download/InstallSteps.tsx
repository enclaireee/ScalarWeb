import type { ReactNode } from "react";
import { ScalarAppIcon } from "@/components/brand/ScalarAppIcon";
import { ScalarMark } from "@/components/brand/ScalarMark";
import { Icon } from "@/components/ui/Icon";
import { MiniKeycap } from "@/components/ui/MiniKeycap";
import { Raised } from "@/components/ui/Raised";
import { Well } from "@/components/ui/Well";

/*
 * README.md, "Installation & Updates", plus the one step the README leaves out: releases are
 * signed ad hoc (release.yml, CODE_SIGN_IDENTITY "-") and not notarized, so Gatekeeper blocks
 * the first launch until you choose Open Anyway (CHANGELOG.md mentions it too).
 */
export function InstallSteps() {
  return (
    <ol className="grid gap-5 lg:grid-cols-3">
      <Step number={1} title="Drag Scalar to Applications" illustration={<DragIllustration />}>
        Open the disk image you downloaded and drag Scalar into your Applications folder.
      </Step>

      <Step number={2} title="Allow it to open, once" illustration={<GatekeeperIllustration />}>
        <p>
          Scalar’s releases are signed ad hoc by its open-source build and aren’t notarized by
          Apple. So the first time you open Scalar, macOS blocks it and says it can’t verify the
          app.
        </p>
        <p className="mt-3">
          Open{" "}
          <strong className="font-semibold text-ink">
            System Settings → Privacy &amp; Security
          </strong>
          , scroll to Security, click{" "}
          <strong className="font-semibold text-ink">Open Anyway</strong> next to Scalar, and
          confirm with your password or Touch ID. You only do this once. You can{" "}
          <a href="#verify" className="font-medium text-accent-text hover:underline">
            check the download’s SHA-256
          </a>{" "}
          first.
        </p>
      </Step>

      <Step
        number={3}
        title="Take the tour, then press ⌥ Space"
        illustration={<ShortcutIllustration />}
      >
        A short welcome tour shows you the shortcut, lets you try the Quick Bar live and sets your
        conventions. Then press ⌥ Space to start calculating from anywhere.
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
    <Raised as="li" data-reveal style={{ "--i": number - 1 }} className="rounded-[20px] p-3">
      <Well
        aria-hidden="true"
        className="flex h-[150px] items-center justify-center overflow-hidden rounded-[13px]"
      >
        {illustration}
      </Well>
      <div className="px-3 pt-5 pb-3">
        <h3 className="flex items-center gap-3 text-[17px] font-semibold text-ink">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-wash text-[13px] font-semibold text-accent-text">
            {number}
          </span>
          {title}
        </h3>
        <div className="mt-3 text-[14.5px] leading-relaxed text-ink-2">{children}</div>
      </div>
    </Raised>
  );
}

function DragIllustration() {
  return (
    <div className="flex items-center gap-5">
      <div className="flex flex-col items-center gap-1.5">
        <ScalarAppIcon size={58} />
        <span className="text-[11px] font-medium text-ink-2">Scalar</span>
      </div>
      <Icon name="arrowRight" size={20} className="text-ink-3" />
      <div className="flex flex-col items-center gap-1.5">
        <svg width="58" height="58" viewBox="0 0 58 58" className="text-periwinkle">
          <path
            d="M7 15a4 4 0 0 1 4-4h11.5a4 4 0 0 1 2.9 1.25L28 15h19a4 4 0 0 1 4 4v3H7z"
            fill="currentColor"
            opacity="0.75"
          />
          <rect x="7" y="19" width="44" height="30" rx="4" fill="currentColor" />
          <rect x="7" y="19" width="44" height="30" rx="4" fill="url(#folder-sheen)" />
          <defs>
            <linearGradient id="folder-sheen" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
        <span className="text-[11px] font-medium text-ink-2">Applications</span>
      </div>
    </div>
  );
}

function GatekeeperIllustration() {
  return (
    <div className="w-[250px] rounded-[10px] p-3 raised-low">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-ink">
        <Icon name="shield" size={13} className="text-accent" />
        Privacy &amp; Security
      </p>
      <div className="mt-2.5 flex items-center justify-between gap-3 rounded-[7px] bg-quiet px-2.5 py-2">
        <span className="text-[10.5px] leading-snug text-ink-2">“Scalar” was blocked…</span>
        <span className="quiet-button shrink-0 rounded-[6px] px-2 py-1 text-[10.5px] font-semibold text-ink">
          Open Anyway
        </span>
      </div>
    </div>
  );
}

function ShortcutIllustration() {
  return (
    <div className="flex flex-col items-center gap-4">
      <ScalarMark size={30} weight={1.1} className="text-accent" />
      <span className="flex items-center gap-1.5">
        <MiniKeycap>⌥</MiniKeycap>
        <MiniKeycap>Space</MiniKeycap>
      </span>
    </div>
  );
}
