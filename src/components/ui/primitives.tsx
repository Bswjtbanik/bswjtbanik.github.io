import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { C } from "@/components/content/claim";
import type { Pub } from "@/content/public";

export function Container({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`mx-auto w-full max-w-[1400px] px-5 sm:px-8 ${className}`}>{children}</div>;
}

/** Section opener used everywhere: mono eyebrow, display title with a muted second clause, optional intro. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  muted,
  intro,
  className = "",
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  muted?: string;
  intro?: Pub | null;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <header className={`grid gap-6 lg:grid-cols-12 lg:items-end ${className}`}>
      <div className="lg:col-span-7">
        <p className="type-eyebrow">{eyebrow}</p>
        <h2 id={id} className="type-display mt-4 text-[clamp(2.5rem,5.6vw,5rem)]">
          {title} {muted ? <span className="text-fg-subtle">{muted}</span> : null}
        </h2>
      </div>
      <div className="lg:col-span-4 lg:col-start-9">
        {intro ? (
          <p className="text-lg text-fg-muted">
            <C p={intro} />
          </p>
        ) : null}
        {children}
      </div>
    </header>
  );
}

type ButtonProps = { variant?: "primary" | "secondary" | "ghost"; className?: string; children: ReactNode };
const buttonClass = (variant: ButtonProps["variant"] = "primary") =>
  ({
    primary: "bg-accent-fill text-accent-fg hover:brightness-110",
    secondary: "border border-line-strong text-fg hover:bg-surface-2",
    ghost: "text-fg-muted hover:text-fg",
  })[variant];

export function ButtonLink({
  variant,
  className = "",
  children,
  ...props
}: ButtonProps & Omit<ComponentProps<typeof Link>, "className" | "children">) {
  return (
    <Link
      {...props}
      className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-[15px] font-medium transition-[background,filter,transform] duration-300 active:scale-[0.98] sm:px-6 sm:py-3.5 ${buttonClass(variant)} ${className}`}
    >
      {children}
    </Link>
  );
}

export function Chip({ children, className = "", style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <span className={`inline-flex items-center rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-fg-muted ${className}`} style={style}>
      {children}
    </span>
  );
}
