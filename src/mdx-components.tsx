import type { MDXComponents } from "mdx/types";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { CodeBlock } from "@/components/code/code-block";
import { Diagram } from "@/components/diagrams/diagram";

const slug = (children: ReactNode) =>
  String(Array.isArray(children) ? children.join("") : children)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Editorial article typography (Concept C), sharing tokens and code styling with the rest of the site. */
const components: MDXComponents = {
  h2: ({ children }) => (
    <h2 id={slug(children)} className="mt-16 mb-5 scroll-mt-24 text-3xl font-semibold tracking-tight text-fg sm:text-[2.1rem]">
      {children}
    </h2>
  ),
  h3: ({ children }) => <h3 className="mt-10 mb-3 text-xl font-semibold tracking-tight text-fg">{children}</h3>,
  p: ({ children }) => <p className="my-6">{children}</p>,
  a: ({ href, children }) => (
    <a href={href} className="text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent">
      {children}
    </a>
  ),
  strong: ({ children }) => <strong className="font-semibold text-fg">{children}</strong>,
  ul: ({ children }) => <ul className="my-6 grid gap-3 pl-0">{children}</ul>,
  li: ({ children }) => (
    <li className="relative pl-6 before:absolute before:top-[0.7em] before:left-0 before:h-px before:w-3 before:bg-accent">{children}</li>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-12 border-l-2 border-accent py-1 pl-6 font-serif text-[1.9rem] leading-[1.2] text-fg italic sm:-mx-10 sm:text-[2.3rem] [&>p]:my-0">
      {children}
    </blockquote>
  ),
  code: ({ children }) => (
    <code className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[0.85em] text-fg">{children}</code>
  ),
  pre: ({ children }) => {
    const code = isValidElement(children) ? (children as ReactElement<{ children?: string; className?: string }>) : null;
    const lang = code?.props.className?.includes("yaml") ? "yaml" : "swift";
    return <CodeBlock code={String(code?.props.children ?? "")} language={lang} className="my-8 sm:-mx-10" />;
  },
  Diagram: ({ id }: { id: string }) => (
    <div className="not-prose my-12 sm:-mx-16 lg:-mx-40">
      <Diagram id={id} />
    </div>
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
