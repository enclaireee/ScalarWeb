import type { Inline } from "@/lib/changelog";

/** Renders the inline Markdown parsed from CHANGELOG.md. */
export function InlineMarkdown({ nodes }: { nodes: Inline[] }) {
  return nodes.map((node, index) => {
    switch (node.type) {
      case "text":
        return node.value;
      case "code":
        return (
          <code
            key={index}
            className="bg-quiet rounded-[5px] px-1.5 py-0.5 text-[0.88em] text-ink [font-variant-ligatures:none]"
          >
            {node.value}
          </code>
        );
      case "math":
        // Typeset on the server by KaTeX from the changelog's own text.
        return <span key={index} dangerouslySetInnerHTML={{ __html: node.html }} />;
      case "strong":
        return (
          <strong key={index} className="font-semibold text-ink">
            <InlineMarkdown nodes={node.children} />
          </strong>
        );
      case "em":
        return (
          <em key={index}>
            <InlineMarkdown nodes={node.children} />
          </em>
        );
      case "link":
        return (
          <a
            key={index}
            href={node.href}
            className="font-medium text-accent-text underline-offset-2 hover:underline"
          >
            <InlineMarkdown nodes={node.children} />
          </a>
        );
    }
  });
}
