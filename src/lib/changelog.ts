import "server-only";
import { cacheLife } from "next/cache";
import { renderMath } from "./katex";
import { REPO } from "./site";

/*
 * CHANGELOG.md, fetched from the repository's main branch and parsed into its Keep a Changelog
 * structure: releases, their change groups (Added, Changed, …) and nested bullet lists. Only the
 * Markdown the file uses is understood: headings, paragraphs, lists, bold, *italics*, code, links,
 * and inline math between dollar signs, typeset with KaTeX.
 */

const CHANGELOG_RAW_URL = `https://raw.githubusercontent.com/${REPO}/main/CHANGELOG.md`;

export type Inline =
  | { type: "text"; value: string }
  | { type: "code"; value: string }
  | { type: "math"; html: string }
  | { type: "strong"; children: Inline[] }
  | { type: "em"; children: Inline[] }
  | { type: "link"; href: string; children: Inline[] };

export type ListItem = { content: Inline[]; children: ListItem[] };

export type ChangeGroup = { title: string; items: ListItem[]; notes: Inline[][] };

export type Release = {
  /** "Unreleased" or a version such as "1.1.0". */
  version: string;
  /** ISO date, for released versions. */
  date?: string;
  /** Anchor: "unreleased" or "v1.1.0", matching the repository's tag names. */
  id: string;
  groups: ChangeGroup[];
};

// Math only counts when it looks like TeX (it has a backslash, ^ or _), so a price or a shell
// variable stays text.
const INLINE_PATTERN =
  /`([^`]+)`|\$((?=[^$]*[\\^_])[^\s$](?:[^$]*[^\s$])?)\$|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|\*([^*\s](?:[^*]*[^*\s])?)\*/;

/** Inline TeX, typeset on the server; left as written if KaTeX can't read it. */
function math(tex: string): Inline {
  try {
    return { type: "math", html: renderMath(tex) };
  } catch {
    return { type: "text", value: "$" + tex + "$" };
  }
}

function parseInline(source: string): Inline[] {
  const result: Inline[] = [];
  let rest = source;
  while (rest.length > 0) {
    const match = INLINE_PATTERN.exec(rest);
    if (!match) {
      result.push({ type: "text", value: rest });
      break;
    }
    if (match.index > 0) result.push({ type: "text", value: rest.slice(0, match.index) });
    const [whole, code, tex, strong, linkText, href, em] = match;
    if (code !== undefined) result.push({ type: "code", value: code });
    else if (tex !== undefined) result.push(math(tex));
    else if (strong !== undefined) result.push({ type: "strong", children: parseInline(strong) });
    else if (linkText !== undefined && href !== undefined)
      result.push({ type: "link", href, children: parseInline(linkText) });
    else result.push({ type: "em", children: parseInline(em ?? "") });
    rest = rest.slice(match.index + whole.length);
  }
  return result;
}

const RELEASE_HEADING = /^##\s+\[?([^\]\s]+)\]?(?:\s+-\s+(\d{4}-\d{2}-\d{2}))?/;
const LIST_ITEM = /^(\s*)[-*]\s+(.*)$/;

function parseChangelog(markdown: string): Release[] {
  const releases: Release[] = [];
  let release: Release | undefined;
  let group: ChangeGroup | undefined;
  /** Open list items by depth, so nested bullets land under their parent. */
  let stack: { indent: number; item: ListItem }[] = [];
  let paragraph: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length && group) group.notes.push(parseInline(paragraph.join(" ")));
    paragraph = [];
  };

  for (const line of markdown.split(/\r?\n/)) {
    const releaseMatch = RELEASE_HEADING.exec(line);
    if (releaseMatch) {
      flushParagraph();
      const version = releaseMatch[1] ?? "";
      const unreleased = version.toLowerCase() === "unreleased";
      release = {
        version: unreleased ? "Unreleased" : version,
        date: releaseMatch[2],
        id: unreleased ? "unreleased" : `v${version}`,
        groups: [],
      };
      releases.push(release);
      group = undefined;
      stack = [];
      continue;
    }
    if (!release) continue; // The file's title and introduction.

    if (line.startsWith("### ")) {
      flushParagraph();
      group = { title: line.slice(4).trim(), items: [], notes: [] };
      release.groups.push(group);
      stack = [];
      continue;
    }

    const listMatch = LIST_ITEM.exec(line);
    if (listMatch && group) {
      flushParagraph();
      const indent = listMatch[1]?.length ?? 0;
      const item: ListItem = { content: parseInline(listMatch[2] ?? ""), children: [] };
      while (stack.length && (stack[stack.length - 1]?.indent ?? 0) >= indent) stack.pop();
      const parent = stack[stack.length - 1];
      if (parent) parent.item.children.push(item);
      else group.items.push(item);
      stack.push({ indent, item });
      continue;
    }

    if (line.trim() === "" || /^\[[^\]]+\]:\s/.test(line)) {
      flushParagraph();
      continue;
    }
    paragraph.push(line.trim());
  }
  flushParagraph();
  return releases;
}

/** The parsed changelog, refreshed at most hourly; `null` if GitHub can't be reached. */
export async function getChangelog(): Promise<Release[] | null> {
  "use cache";
  try {
    const response = await fetch(CHANGELOG_RAW_URL, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`CHANGELOG.md: HTTP ${response.status}`);
    const releases = parseChangelog(await response.text());
    if (releases.length === 0) throw new Error("CHANGELOG.md: no releases found");
    cacheLife("hours");
    return releases;
  } catch {
    cacheLife("minutes");
    return null;
  }
}
