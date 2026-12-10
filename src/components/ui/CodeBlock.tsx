import { CopyButton } from "./CopyButton";

type CodeBlockProps = {
  /** One command per line. */
  code: string;
  /** Accessible name for the copy button. */
  label: string;
  className?: string;
};

/** A terminal snippet on a sunken glass well, with a copy button. */
export function CodeBlock({ code, label, className = "" }: CodeBlockProps) {
  return (
    <div
      className={`flex items-start gap-2 rounded-[14px] bg-sunken py-2 pr-2 pl-4 shadow-[inset_0_0_0_0.5px_var(--line)] ${className}`}
    >
      <pre className="min-w-0 flex-1 overflow-x-auto py-1.5 text-[13px] leading-relaxed text-ink">
        <code>{code}</code>
      </pre>
      <CopyButton text={code} label={label} />
    </div>
  );
}
