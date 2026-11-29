import Link from "next/link";
import { isContentPreview } from "@/content/visibility";

/** Placeholder home until the visual direction is approved (Phase 3 builds the real one). */
export default function Home() {
  return (
    <main
      id="main"
      className="mx-auto flex min-h-[100svh] max-w-3xl flex-col justify-center gap-8 px-6"
    >
      <p className="type-eyebrow">Portfolio v2 · in progress</p>
      <h1 className="type-display text-6xl">Coming soon</h1>
      {isContentPreview ? (
        <ul className="grid gap-3">
          {[
            ["/prototypes/cinematic/", "A — Apple Cinematic"],
            ["/prototypes/engineering-os/", "B — Engineering OS"],
            ["/prototypes/editorial/", "C — Editorial Minimalism"],
          ].map(([href, label]) => (
            <li key={href}>
              <Link
                href={href}
                className="text-xl text-accent underline-offset-4 hover:underline"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </main>
  );
}
