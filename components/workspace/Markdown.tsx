import { memo } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { CodeBlock } from "@/components/workspace/CodeBlock";
import { BIG_O, ComplexityBadge } from "@/components/workspace/ComplexityBadge";

// How each Markdown element is drawn. Headings move down one level (## -> h3)
// because the panel's own title is already the h2.
const components: Components = {
  h2: ({ children }) => (
    <h3 className="mt-10 mb-3 font-display text-[1.75rem] leading-tight tracking-tight first:mt-0">
      {children}
    </h3>
  ),
  h3: ({ children }) => <h4 className="mt-6 mb-2 font-medium">{children}</h4>,
  p: ({ children }) => <p className="my-3 leading-7">{children}</p>,
  ul: ({ children }) => (
    <ul className="my-3 list-disc space-y-2 pl-5 marker:text-muted-foreground">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-3 list-decimal space-y-2 pl-5 marker:text-muted-foreground">
      {children}
    </ol>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mb-8 rounded-lg border border-brand-violet/25 bg-brand-violet/10 px-4 text-sm">
      {children}
    </blockquote>
  ),
  li: ({ children }) => <li className="pl-1 leading-7">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-link underline underline-offset-4"
    >
      {children}
    </a>
  ),
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto rounded-lg border">
      <table className="w-full text-left text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b px-4 py-2.5 font-medium">{children}</th>
  ),
  td: ({ children }) => (
    <td className="px-4 py-2.5 [tr:not(:last-child)>&]:border-b">{children}</td>
  ),

  // Fenced blocks arrive as <pre><code class="language-x">. Reading them from the
  // syntax tree (`node`) here means `code` below only ever handles inline code.
  pre: ({ node, children }) => {
    const codeNode = node?.children[0];
    if (codeNode?.type !== "element") return <pre>{children}</pre>;

    const text = codeNode.children[0];
    const className = String(codeNode.properties.className ?? "");
    return (
      <CodeBlock
        code={text?.type === "text" ? text.value.replace(/\n$/, "") : ""}
        language={/language-(\S+)/.exec(className)?.[1] ?? ""}
      />
    );
  },
  code: ({ children }) => {
    const text = String(children);
    if (BIG_O.test(text)) return <ComplexityBadge value={text} />;
    return (
      <code className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[0.8125rem] break-words">
        {children}
      </code>
    );
  },
};

const remarkPlugins = [remarkGfm]; // Adds tables.

/**
 * Renders the model's Markdown. react-markdown builds React elements and ignores
 * raw HTML, so text from the AI (or hidden in someone's pasted code) can't inject
 * a script. Images are blocked too: loading one could leak data to another site.
 */
export const Markdown = memo(function Markdown({ text }: { text: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={remarkPlugins}
      components={components}
      disallowedElements={["img"]}
    >
      {text}
    </ReactMarkdown>
  );
});
