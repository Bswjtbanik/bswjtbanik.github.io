"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const concepts = [
  { href: "/prototypes/cinematic/", key: "A", name: "Apple Cinematic" },
  { href: "/prototypes/engineering-os/", key: "B", name: "Engineering OS" },
  { href: "/prototypes/editorial/", key: "C", name: "Editorial Minimalism" },
];

export function PrototypeSwitcher() {
  const path = usePathname();
  return (
    <nav
      aria-label="Design concepts"
      className="fixed right-3 bottom-3 z-50 flex items-center gap-1 rounded-full border border-line bg-bg/80 p-1 backdrop-blur-xl"
    >
      {concepts.map((c) => {
        const active = path?.startsWith(c.href.slice(0, -1));
        return (
          <Link
            key={c.key}
            href={c.href}
            title={c.name}
            aria-label={`Concept ${c.key}: ${c.name}`}
            aria-current={active ? "page" : undefined}
            className={`grid size-9 place-items-center rounded-full font-mono text-xs ${active ? "bg-fg text-bg" : "text-fg-muted hover:text-fg"}`}
          >
            {c.key}
          </Link>
        );
      })}
      <ThemeToggle className="border-transparent" />
    </nav>
  );
}
