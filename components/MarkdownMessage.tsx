"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

export default function MarkdownMessage({ children, className }: { children: string; className?: string }) {
  // Providers sometimes return HTML line-break tags despite being asked for
  // Markdown. Convert only this harmless formatting tag into Markdown hard
  // breaks; keep raw HTML disabled so model output cannot inject markup.
  const markdown = children.replace(/(?:<br\s*\/?>|&lt;br\s*\/?&gt;)/gi, "  \n");
  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: "ignore" }]]}
        components={{
          h1: ({ children }) => <h1 className="mt-4 mb-2 text-xl font-bold first:mt-0">{children}</h1>,
          h2: ({ children }) => <h2 className="mt-4 mb-2 text-lg font-bold first:mt-0">{children}</h2>,
          h3: ({ children }) => <h3 className="mt-3 mb-1 text-base font-semibold first:mt-0">{children}</h3>,
          p: ({ children }) => <p className="my-2 last:mb-0">{children}</p>,
          ul: ({ children }) => <ul className="my-2 list-disc pl-6">{children}</ul>,
          ol: ({ children }) => <ol className="my-2 list-decimal pl-6">{children}</ol>,
          li: ({ children }) => <li className="my-1 pl-1">{children}</li>,
          blockquote: ({ children }) => <blockquote className="my-2 border-l-2 border-border pl-4 text-muted-foreground">{children}</blockquote>,
          pre: ({ children }) => <pre className="my-3 overflow-x-auto rounded-lg bg-muted p-3 text-sm">{children}</pre>,
          code: ({ children, className }) => className
            ? <code className={className}>{children}</code>
            : <code className="rounded bg-muted px-1 py-0.5 text-[0.9em]">{children}</code>,
          a: ({ children, href }) => <a className="text-primary underline underline-offset-2" href={href} target="_blank" rel="noreferrer">{children}</a>,
          table: ({ children }) => <div className="my-3 overflow-x-auto"><table className="w-full border-collapse">{children}</table></div>,
          th: ({ children }) => <th className="border border-border px-2 py-1 text-left font-semibold">{children}</th>,
          td: ({ children }) => <td className="border border-border px-2 py-1">{children}</td>,
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
