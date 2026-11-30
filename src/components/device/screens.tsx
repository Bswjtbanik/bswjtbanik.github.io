import type { CSSProperties, ReactNode } from "react";
import type { Project } from "@/content/schema";
import type { Shot } from "./media";
import { ShotImage } from "./shot-image";

/**
 * The minimum a device screen needs — safe to pass to client components. `shots` are authorised
 * real screenshots (or, in preview builds only, pending ones); without them, wireframes are used.
 */
export type DeviceProject = { slug: string; domain: Project["domain"]; accent: string; name: string; shots?: Shot[] };

/**
 * Original, illustrative wireframes per product domain. They intentionally avoid client
 * logos, real data and real UI — they suggest the *kind* of product, not its implementation.
 * All dimensions are in em; the device sets font-size relative to its width.
 */

/** Picks black or white text for an accent fill, whichever has the higher WCAG contrast. */
export function onAccent(hex: string): "#000" | "#fff" {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (L + 0.05) / 0.05 >= 1.05 / (L + 0.05) ? "#000" : "#fff";
}

type Appearance = "dark" | "light";
type ScreenProps = {
  accent: string;
  appearance?: Appearance;
  variant?: number;
};

const palettes: Record<Appearance, CSSProperties> = {
  dark: {
    ["--s-bg" as string]: "#000",
    ["--s-card" as string]: "#1c1c1e",
    ["--s-card2" as string]: "#2c2c2e",
    ["--s-fg" as string]: "#fff",
    ["--s-muted" as string]: "#8e8e93",
    ["--s-line" as string]: "rgb(255 255 255 / 0.08)",
  },
  light: {
    ["--s-bg" as string]: "#f2f2f7",
    ["--s-card" as string]: "#fff",
    ["--s-card2" as string]: "#e5e5ea",
    ["--s-fg" as string]: "#000",
    ["--s-muted" as string]: "#6c6c70",
    ["--s-line" as string]: "rgb(0 0 0 / 0.08)",
  },
};

function Shell({
  accent,
  appearance = "dark",
  title,
  children,
}: ScreenProps & { title: string; children: ReactNode }) {
  return (
    <div
      className="flex h-full w-full flex-col"
      style={{
        ...palettes[appearance],
        background: "var(--s-bg)",
        color: "var(--s-fg)",
        ["--s-accent" as string]: accent,
        ["--s-on-accent" as string]: onAccent(accent),
      }}
    >
      <StatusBar />
      <div className="px-[1.1em] pt-[0.6em] pb-[0.5em]">
        <div className="text-[2em] font-bold tracking-[-0.02em]">{title}</div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-[0.7em] px-[1.1em]">
        {children}
      </div>
      <TabBar />
    </div>
  );
}

function StatusBar() {
  return (
    <div className="flex items-center justify-between px-[2em] pt-[1.05em] text-[0.95em] font-semibold">
      <span>9:41</span>
      <span className="flex items-center gap-[0.3em]">
        <span className="inline-block h-[0.7em] w-[1.1em] rounded-[0.15em] border border-current opacity-80" />
      </span>
    </div>
  );
}

function TabBar() {
  return (
    <div className="mt-auto flex justify-around border-t border-[var(--s-line)] px-[1em] pt-[0.7em] pb-[1.8em]">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="block size-[1.4em] rounded-[0.4em]"
          style={{ background: i === 0 ? "var(--s-accent)" : "var(--s-card2)" }}
        />
      ))}
    </div>
  );
}

const Card = ({
  children,
  className = "",
  style,
}: {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}) => (
  <div
    className={`rounded-[1em] bg-[var(--s-card)] p-[0.9em] ${className}`}
    style={style}
  >
    {children}
  </div>
);

const Bar = ({ w, strong = false }: { w: string; strong?: boolean }) => (
  <span
    className="block h-[0.55em] rounded-full"
    style={{
      width: w,
      background: strong ? "var(--s-fg)" : "var(--s-card2)",
      opacity: strong ? 0.9 : 1,
    }}
  />
);

/* ── Travel ─────────────────────────────────────────────────────────── */
function Travel(p: ScreenProps) {
  const v = (p.variant ?? 0) % 3;
  if (v === 1)
    return (
      <Shell {...p} title="Results">
        {[0, 1, 2, 3].map((i) => (
          <Card key={i} className="flex items-center justify-between">
            <div className="flex flex-col gap-[0.35em]">
              <span className="text-[1.15em] font-semibold">
                {["07:10", "09:45", "13:20", "18:05"][i]}
              </span>
              <Bar w="4em" />
            </div>
            <span className="h-px flex-1 mx-[0.8em] border-t border-dashed border-[var(--s-muted)] opacity-50" />
            <div className="flex flex-col items-end gap-[0.35em]">
              <span
                className="text-[1.05em] font-semibold"
                style={{ color: i === 0 ? "var(--s-accent)" : undefined }}
              >
                {i === 0 ? "Best" : "—"}
              </span>
              <Bar w="3em" />
            </div>
          </Card>
        ))}
      </Shell>
    );
  if (v === 2)
    return (
      <Shell {...p} title="Boarding">
        <Card
          className="flex flex-col gap-[0.9em]"
          style={{ background: "var(--s-accent)", color: "var(--s-on-accent)" }}
        >
          <div className="flex items-end justify-between">
            <span className="text-[2.4em] font-bold tracking-tight">DAC</span>
            <span className="mb-[0.6em] text-[1em] opacity-80">✈︎</span>
            <span className="text-[2.4em] font-bold tracking-tight">SIN</span>
          </div>
          <div className="grid grid-cols-3 gap-[0.5em] text-[0.8em] opacity-90">
            <span>Gate —</span>
            <span>Seat —</span>
            <span>Group —</span>
          </div>
        </Card>
        <Card className="grid aspect-square place-items-center">
          <div className="grid size-[60%] grid-cols-6 gap-[0.2em]">
            {Array.from({ length: 36 }).map((_, i) => (
              <span
                key={i}
                className="rounded-[0.1em]"
                style={{
                  background: (i * 7) % 3 ? "var(--s-fg)" : "transparent",
                }}
              />
            ))}
          </div>
        </Card>
      </Shell>
    );
  return (
    <Shell {...p} title="Where to?">
      <Card className="flex flex-col gap-[0.8em]">
        <div className="flex items-center gap-[0.7em]">
          <span
            className="size-[0.8em] rounded-full border-2"
            style={{ borderColor: "var(--s-accent)" }}
          />
          <span className="text-[1.1em] font-semibold">Dhaka</span>
        </div>
        <span className="ml-[0.35em] h-[1em] border-l border-dashed border-[var(--s-muted)]" />
        <div className="flex items-center gap-[0.7em]">
          <span
            className="size-[0.8em] rounded-full"
            style={{ background: "var(--s-accent)" }}
          />
          <span className="text-[1.1em] font-semibold">Singapore</span>
        </div>
      </Card>
      <div className="grid grid-cols-2 gap-[0.7em]">
        <Card className="flex flex-col gap-[0.4em]">
          <Bar w="50%" />
          <span className="text-[1.05em] font-semibold">Depart</span>
        </Card>
        <Card className="flex flex-col gap-[0.4em]">
          <Bar w="50%" />
          <span className="text-[1.05em] font-semibold">1 Adult</span>
        </Card>
      </div>
      <div
        className="rounded-[0.9em] py-[0.9em] text-center text-[1.05em] font-semibold"
        style={{ background: "var(--s-accent)", color: "var(--s-on-accent)" }}
      >
        Search flights
      </div>
      <Card
        className="flex flex-1 flex-col gap-[0.5em]"
        style={{ minHeight: 0 }}
      >
        <Bar w="40%" strong />
        <Bar w="80%" />
        <Bar w="65%" />
      </Card>
    </Shell>
  );
}

/* ── Remittance ─────────────────────────────────────────────────────── */
function Remittance(p: ScreenProps) {
  const v = (p.variant ?? 0) % 3;
  if (v === 1)
    return (
      <Shell {...p} title="Verify identity">
        <Card className="grid aspect-[4/3] place-items-center">
          <div
            className="grid size-[55%] place-items-center rounded-[0.8em] border-2 border-dashed"
            style={{ borderColor: "var(--s-accent)" }}
          >
            <span className="text-[0.85em] text-[var(--s-muted)]">
              ID document
            </span>
          </div>
        </Card>
        {["Document", "Selfie", "Review"].map((s, i) => (
          <Card key={s} className="flex items-center gap-[0.7em]">
            <span
              className="grid size-[1.5em] place-items-center rounded-full text-[0.75em] font-bold"
              style={{
                background: i === 0 ? "var(--s-accent)" : "var(--s-card2)",
                color: i === 0 ? "var(--s-on-accent)" : "var(--s-muted)",
              }}
            >
              {i + 1}
            </span>
            <span className="text-[1em] font-medium">{s}</span>
          </Card>
        ))}
      </Shell>
    );
  if (v === 2)
    return (
      <Shell {...p} title="Pay with">
        {["FPX", "DuitNow", "Touch 'n Go", "Card"].map((m, i) => (
          <Card key={m} className="flex items-center justify-between">
            <span className="text-[1.05em] font-medium">{m}</span>
            <span
              className="size-[1.2em] rounded-full border-2"
              style={{
                borderColor: i === 1 ? "var(--s-accent)" : "var(--s-card2)",
                background: i === 1 ? "var(--s-accent)" : "transparent",
              }}
            />
          </Card>
        ))}
      </Shell>
    );
  return (
    <Shell {...p} title="Send money">
      <Card className="flex flex-col gap-[0.3em]">
        <span className="text-[0.85em] text-[var(--s-muted)]">You send</span>
        <span className="text-[2.4em] font-bold tracking-tight">
          1,000 <span className="text-[0.5em] text-[var(--s-muted)]">MYR</span>
        </span>
      </Card>
      <div className="flex items-center gap-[0.6em] px-[0.4em] text-[0.85em] text-[var(--s-muted)]">
        <span
          className="grid size-[1.6em] place-items-center rounded-full"
          style={{ background: "var(--s-accent)", color: "var(--s-on-accent)" }}
        >
          ⇅
        </span>
        Illustrative rate
      </div>
      <Card className="flex flex-col gap-[0.3em]">
        <span className="text-[0.85em] text-[var(--s-muted)]">
          They receive
        </span>
        <span className="text-[2.4em] font-bold tracking-tight">
          — <span className="text-[0.5em] text-[var(--s-muted)]">BDT</span>
        </span>
      </Card>
      <div
        className="rounded-[0.9em] py-[0.9em] text-center text-[1.05em] font-semibold"
        style={{ background: "var(--s-accent)", color: "var(--s-on-accent)" }}
      >
        Continue
      </div>
    </Shell>
  );
}

/* ── Lending ────────────────────────────────────────────────────────── */
function Lending(p: ScreenProps) {
  const v = (p.variant ?? 0) % 3;
  const ring = (pct: number) => (
    <svg viewBox="0 0 100 100" className="size-[11em]" aria-hidden>
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        stroke="var(--s-card2)"
        strokeWidth="9"
      />
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        stroke="var(--s-accent)"
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray={`${pct * 2.64} 264`}
        transform="rotate(-90 50 50)"
      />
    </svg>
  );
  if (v === 1)
    return (
      <Shell {...p} title="Schedule">
        {[0, 1, 2, 3, 4].map((i) => (
          <Card key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-[0.7em]">
              <span
                className="size-[0.7em] rounded-full"
                style={{
                  background: i < 2 ? "var(--s-accent)" : "var(--s-card2)",
                }}
              />
              <Bar w="5em" />
            </div>
            <span className="text-[0.9em] text-[var(--s-muted)]">
              {i < 2 ? "Paid" : "Due"}
            </span>
          </Card>
        ))}
      </Shell>
    );
  if (v === 2)
    return (
      <Shell {...p} title="Done">
        <div className="flex flex-1 flex-col items-center justify-center gap-[1em] text-center">
          <span
            className="grid size-[5em] place-items-center rounded-full text-[2em]"
            style={{
              background: "var(--s-accent)",
              color: "var(--s-on-accent)",
            }}
          >
            ✓
          </span>
          <span className="text-[1.3em] font-semibold">Repayment received</span>
          <span className="max-w-[16em] text-[0.9em] text-[var(--s-muted)]">
            Returning you to the main app…
          </span>
        </div>
      </Shell>
    );
  return (
    <Shell {...p} title="Your loan">
      <Card className="flex flex-col items-center gap-[0.6em] py-[1.4em]">
        <div className="relative grid place-items-center">
          {ring(40)}
          <span className="absolute text-[1.6em] font-bold">40%</span>
        </div>
        <span className="text-[0.85em] text-[var(--s-muted)]">
          Illustrative progress
        </span>
      </Card>
      <div
        className="rounded-[0.9em] py-[0.9em] text-center text-[1.05em] font-semibold"
        style={{ background: "var(--s-accent)", color: "var(--s-on-accent)" }}
      >
        Make a payment
      </div>
    </Shell>
  );
}

/* ── Banking ────────────────────────────────────────────────────────── */
function Banking(p: ScreenProps) {
  const v = (p.variant ?? 0) % 3;
  if (v === 1)
    return (
      <Shell {...p} title="Transfer">
        {["Own account", "Another bank (NPSB)", "BEFTN", "RTGS"].map((m, i) => (
          <Card key={m} className="flex items-center gap-[0.8em]">
            <span
              className="size-[2em] rounded-[0.6em]"
              style={{
                background: i === 0 ? "var(--s-accent)" : "var(--s-card2)",
              }}
            />
            <span className="text-[1em] font-medium">{m}</span>
          </Card>
        ))}
      </Shell>
    );
  if (v === 2)
    return (
      <Shell {...p} title="Sign in">
        <div className="flex flex-1 flex-col items-center justify-center gap-[1.2em]">
          <span
            className="grid size-[5em] place-items-center rounded-[1.4em] border-2"
            style={{ borderColor: "var(--s-accent)" }}
          >
            <span
              className="size-[2.4em] rounded-full border-2"
              style={{ borderColor: "var(--s-accent)" }}
            />
          </span>
          <span className="text-[1.1em] font-semibold">Biometric sign-in</span>
          <div className="flex gap-[0.6em]">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="size-[0.8em] rounded-full"
                style={{ background: i < 2 ? "var(--s-fg)" : "var(--s-card2)" }}
              />
            ))}
          </div>
        </div>
      </Shell>
    );
  return (
    <Shell {...p} title="Accounts">
      <Card
        className="flex flex-col gap-[0.5em]"
        style={{ background: "var(--s-accent)", color: "var(--s-on-accent)" }}
      >
        <span className="text-[0.8em] font-medium opacity-70">
          Savings · illustrative
        </span>
        <span className="text-[2.1em] font-bold tracking-tight">৳ ••••••</span>
      </Card>
      <div className="grid grid-cols-4 gap-[0.6em]">
        {["Send", "QR", "Top-up", "Bills"].map((a) => (
          <div key={a} className="flex flex-col items-center gap-[0.35em]">
            <span className="grid size-[3em] place-items-center rounded-full bg-[var(--s-card)]" />
            <span className="text-[0.72em] text-[var(--s-muted)]">{a}</span>
          </div>
        ))}
      </div>
      <div className="mt-[0.3em] flex items-center justify-between">
        <span className="text-[1.15em] font-semibold">Recent</span>
        <span className="text-[0.85em]" style={{ color: "var(--s-accent)" }}>
          See all
        </span>
      </div>
      <Card className="flex flex-col gap-[0.95em]">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-[0.7em]">
            <span className="size-[2.2em] shrink-0 rounded-full bg-[var(--s-card2)]" />
            <div className="flex flex-1 flex-col gap-[0.35em]">
              <Bar w={["55%", "70%", "45%", "60%", "50%"][i]} strong />
              <Bar w="30%" />
            </div>
            <Bar w="16%" />
          </div>
        ))}
      </Card>
    </Shell>
  );
}

/* ── Payments ───────────────────────────────────────────────────────── */
function Payments(p: ScreenProps) {
  const v = (p.variant ?? 0) % 3;
  if (v !== 0) return <Banking {...p} variant={v} />;
  return (
    <Shell {...p} title="Scan to pay">
      <div className="relative grid flex-1 place-items-center rounded-[1.2em] bg-[var(--s-card)]">
        <div className="relative size-[62%]">
          {[
            "left-0 top-0 border-l-4 border-t-4",
            "right-0 top-0 border-r-4 border-t-4",
            "left-0 bottom-0 border-l-4 border-b-4",
            "right-0 bottom-0 border-r-4 border-b-4",
          ].map((c) => (
            <span
              key={c}
              className={`absolute size-[22%] rounded-[0.4em] ${c}`}
              style={{ borderColor: "var(--s-accent)" }}
            />
          ))}
          <span
            className="absolute inset-x-[8%] top-1/2 h-[2px]"
            style={{
              background: "var(--s-accent)",
              boxShadow: "0 0 12px var(--s-accent)",
            }}
          />
        </div>
      </div>
      <Card className="mb-[0.6em] text-center text-[0.9em] text-[var(--s-muted)]">
        Align the QR code within the frame
      </Card>
    </Shell>
  );
}

const byDomain: Record<Project["domain"], (p: ScreenProps) => ReactNode> = {
  travel: Travel,
  remittance: Remittance,
  lending: Lending,
  banking: Banking,
  payments: Payments,
};

export const SCREEN_COUNT = 3;

export function ProjectScreen({
  project,
  variant = 0,
  appearance = "dark",
}: {
  project: DeviceProject;
  variant?: number;
  appearance?: Appearance;
}) {
  const Screen = byDomain[project.domain];
  return (
    <Screen accent={project.accent} variant={variant} appearance={appearance} />
  );
}

/** Real screenshots replace wireframes as a set — the two are never mixed in one gallery. */
export const hasShots = (p: DeviceProject) => (p.shots?.length ?? 0) > 0;
export const screenCount = (p: DeviceProject) => (hasShots(p) ? p.shots!.length : SCREEN_COUNT);
export const screenLabel = (p: DeviceProject, i: number) =>
  hasShots(p) ? (p.shots![i].caption?.text ?? p.shots![i].alt) : screenLabels[p.domain][i];

/** One screen: the real screenshot at `index` when available, otherwise the matching wireframe. */
export function DeviceScreen({
  project,
  index = 0,
  appearance = "dark",
  eager = false,
}: {
  project: DeviceProject;
  index?: number;
  appearance?: Appearance;
  eager?: boolean;
}) {
  if (hasShots(project)) {
    const shot = project.shots![index % project.shots!.length];
    return <ShotImage shot={shot} eager={eager} />;
  }
  return <ProjectScreen project={project} variant={index} appearance={appearance} />;
}

export const screenLabels: Record<Project["domain"], string[]> = {
  travel: ["Flight search", "Search results", "Boarding pass"],
  remittance: ["Send money", "Identity verification", "Payment method"],
  lending: ["Loan overview", "Repayment schedule", "Repayment confirmation"],
  banking: ["Accounts", "Fund transfer", "Biometric sign-in"],
  payments: ["QR scanner", "Fund transfer", "Biometric sign-in"],
};
