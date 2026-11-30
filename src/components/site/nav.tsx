"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import type { PublicSections } from "@/content/public";

type NavLink = { href: string; label: string; section?: string };

export function Nav({ brand, sections }: { brand: string; sections: PublicSections }) {
  const path = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Only sections with publishable content are linked.
  const links: NavLink[] = [
    ...(sections.work ? [{ href: "/#work", label: "Work", section: "work" }] : []),
    ...(sections.expertise ? [{ href: "/#expertise", label: "Expertise", section: "expertise" }] : []),
    ...(sections.journey ? [{ href: "/#journey", label: "Journey", section: "journey" }] : []),
    { href: "/lab/", label: "Lab" },
    ...(sections.writing ? [{ href: "/writing/", label: "Writing" }] : []),
  ];
  const menu: NavLink[] = sections.contact ? [...links, { href: "/#contact", label: "Contact" }] : links;

  // Scroll-spy on the homepage.
  useEffect(() => {
    if (path !== "/") return;
    const ids = ["work", "expertise", "engineering", "journey", "contact"];
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);

  // Close the menu on Escape and when the route changes.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    menuRef.current?.querySelector("a")?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (l: NavLink) =>
    l.section ? path === "/" && active === l.section : path.startsWith(l.href.replace(/\/$/, ""));

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex justify-center px-3 pt-3 sm:px-4 sm:pt-4">
      <nav
        aria-label="Primary"
        className="flex w-full max-w-fit items-center gap-1 rounded-full border border-line bg-bg/75 py-1.5 pr-1.5 pl-4 text-sm shadow-[0_8px_30px_-12px_rgb(0_0_0/0.5)] backdrop-blur-xl"
      >
        <Link href="/" className="mr-2 font-semibold tracking-tight" aria-label={`${brand} — home`}>
          {brand}
        </Link>
        <ul className="hidden items-center md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={isActive(l) ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 transition-colors ${isActive(l) ? "text-fg" : "text-fg-muted hover:text-fg"}`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <ThemeToggle className="ml-1 border-transparent" />
        {sections.contact ? (
          <Link href="/#contact" className="ml-1 hidden rounded-full bg-fg px-3.5 py-1.5 font-medium text-bg sm:block">
            Contact
          </Link>
        ) : null}
        <button
          type="button"
          className="ml-1 grid size-9 place-items-center rounded-full text-fg md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
        </button>
      </nav>
      {open ? (
        <div
          id="mobile-menu"
          ref={menuRef}
          className="absolute inset-x-3 top-[4.25rem] rounded-3xl border border-line bg-bg/95 p-3 shadow-2xl backdrop-blur-xl md:hidden"
        >
          <ul className="grid">
            {menu.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-lg font-medium tracking-tight hover:bg-surface-2"
                >
                  {l.label}
                  <span aria-hidden className="text-fg-subtle">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </header>
  );
}
