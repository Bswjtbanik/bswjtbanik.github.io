import { tokenColor, tokenize } from "./swift";

/** Static, server-rendered highlighted code (no client JS). Used in articles and decorative tiles. */
export function CodeBlock({
  code,
  language = "swift",
  className = "",
  filename,
}: {
  code: string;
  language?: "swift" | "yaml";
  className?: string;
  filename?: string;
}) {
  return (
    <figure className={`overflow-hidden rounded-2xl border border-line bg-[var(--code-bg)] ${className}`}>
      {filename ? (
        <figcaption className="flex items-center gap-1.5 border-b border-line px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" aria-hidden />
          <span className="size-2.5 rounded-full bg-[#febc2e]" aria-hidden />
          <span className="size-2.5 rounded-full bg-[#28c840]" aria-hidden />
          <span className="ml-2 font-mono text-[11px] text-fg-subtle">{filename}</span>
        </figcaption>
      ) : null}
      <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.7] sm:p-5 sm:text-[13px]">
        <code>
          {tokenize(code.replace(/\n$/, ""), language).map((t, i) => (
            <span key={i} style={{ color: tokenColor[t.kind] }}>
              {t.text}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
