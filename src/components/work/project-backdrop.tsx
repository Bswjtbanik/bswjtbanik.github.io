import type { Project } from "@/content/schema";

/**
 * Original, decorative backdrop per product domain — a visual identity, not product artwork.
 * Pure SVG (server-rendered, no JS); line motion is CSS-only and disabled for reduced motion.
 *  travel     great-circle routes between cities
 *  remittance value flowing between two hubs
 *  lending    a rising repayment schedule
 *  banking    guilloche linework, as on banknotes and cheques
 *  payments   a scan-pattern dot matrix
 */
export function ProjectBackdrop({ domain, accent, className = "" }: { domain: Project["domain"]; accent: string; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ color: accent }}
    >
      <defs>
        <radialGradient id={`bd-fade-${domain}`} cx="65%" cy="45%" r="65%">
          <stop offset="0" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id={`bd-mask-${domain}`}>
          <rect width="800" height="600" fill={`url(#bd-fade-${domain})`} />
        </mask>
      </defs>
      <g mask={`url(#bd-mask-${domain})`} fill="none" stroke="currentColor" strokeLinecap="round">
        {domain === "travel" ? <Travel /> : null}
        {domain === "remittance" ? <Remittance /> : null}
        {domain === "lending" ? <Lending /> : null}
        {domain === "banking" ? <Banking /> : null}
        {domain === "payments" ? <Payments /> : null}
      </g>
    </svg>
  );
}

const cities = [
  [120, 430],
  [300, 250],
  [520, 330],
  [690, 170],
  [610, 500],
  [420, 120],
];
const routes: [number, number, number][] = [
  [0, 1, -120],
  [1, 3, -140],
  [2, 3, -90],
  [0, 4, -160],
  [1, 2, -60],
  [5, 3, -80],
  [2, 4, -70],
];

function Travel() {
  return (
    <>
      {routes.map(([a, b, lift], i) => {
        const [x1, y1] = cities[a];
        const [x2, y2] = cities[b];
        const d = `M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + lift} ${x2} ${y2}`;
        return (
          <g key={i}>
            <path d={d} strokeOpacity="0.14" strokeWidth="1.2" />
            <path d={d} strokeOpacity="0.55" strokeWidth="1.6" strokeDasharray="2 238" className="backdrop-flow" style={{ animationDelay: `${-i * 2}s` }} />
          </g>
        );
      })}
      {cities.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="3.5" fill="currentColor" fillOpacity="0.5" stroke="none" />
          <circle cx={x} cy={y} r="12" strokeOpacity="0.18" />
        </g>
      ))}
    </>
  );
}

function Remittance() {
  const hubs = [
    [200, 300],
    [620, 300],
  ];
  return (
    <>
      {hubs.map(([x, y], i) => (
        <g key={i}>
          {[18, 46, 82, 126].map((r) => (
            <circle key={r} cx={x} cy={y} r={r} strokeOpacity={0.22 - r / 900} />
          ))}
          <circle cx={x} cy={y} r="5" fill="currentColor" fillOpacity="0.6" stroke="none" />
        </g>
      ))}
      {[-90, -45, 0, 45, 90].map((bend, i) => {
        const d = `M200 300 C330 ${300 + bend * 1.6} 490 ${300 - bend * 1.6} 620 300`;
        return (
          <g key={i}>
            <path d={d} strokeOpacity="0.12" />
            <path d={d} strokeOpacity="0.5" strokeWidth="1.6" strokeDasharray="10 70" className="backdrop-flow" style={{ animationDelay: `${-i * 1.7}s` }} />
          </g>
        );
      })}
    </>
  );
}

function Lending() {
  const bars = Array.from({ length: 12 }, (_, i) => i);
  return (
    <>
      {bars.map((i) => {
        const h = 40 + i * 26;
        return <rect key={i} x={150 + i * 46} y={520 - h} width="26" height={h} rx="6" strokeOpacity={0.12 + i * 0.025} />;
      })}
      <path d="M140 500 C330 470 470 330 700 150" strokeOpacity="0.5" strokeWidth="1.6" strokeDasharray="6 10" className="backdrop-flow" />
      {bars.map((i) => (
        <circle key={i} cx={163 + i * 46} cy={548} r="3" fill="currentColor" fillOpacity={i < 7 ? 0.55 : 0.15} stroke="none" />
      ))}
    </>
  );
}

function Banking() {
  // Guilloche: phase-shifted sinusoidal bands, as on banknotes and cheques.
  const band = (y: number, amp: number, freq: number, phase: number) =>
    "M" +
    Array.from({ length: 81 }, (_, k) => {
      const x = k * 10;
      return `${x} ${(y + amp * Math.sin((x / 800) * Math.PI * 2 * freq + phase)).toFixed(1)}`;
    }).join(" L");
  return (
    <>
      {Array.from({ length: 14 }, (_, i) => (
        <path key={`a${i}`} d={band(300, 120, 3, i * 0.45)} strokeOpacity="0.13" />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <path key={`b${i}`} d={band(300, 60, 5, i * 0.6 + 1)} strokeOpacity="0.1" />
      ))}
      <path d={band(300, 120, 3, 0)} strokeOpacity="0.5" strokeWidth="1.4" strokeDasharray="4 60" className="backdrop-flow" />
      {[60, 110, 160].map((r) => (
        <circle key={r} cx="640" cy="150" r={r} strokeOpacity="0.1" strokeDasharray="1 6" />
      ))}
    </>
  );
}

function Payments() {
  const dots: [number, number, number][] = [];
  for (let gx = 0; gx < 22; gx++)
    for (let gy = 0; gy < 16; gy++) {
      const v = Math.abs(Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453) % 1; // stable pseudo-random
      if (v > 0.52) dots.push([180 + gx * 22, 130 + gy * 22, v]);
    }
  return (
    <>
      {dots.map(([x, y, v], i) => (
        <rect key={i} x={x} y={y} width="12" height="12" rx="2.5" fill="currentColor" fillOpacity={0.05 + (v - 0.52) * 0.35} stroke="none" />
      ))}
      {[
        [180, 130],
        [628, 130],
        [180, 460],
      ].map(([x, y], i) => (
        <rect key={i} x={x - 6} y={y - 6} width="48" height="48" rx="10" strokeOpacity="0.4" strokeWidth="2" />
      ))}
      <path d="M150 300 H700" strokeOpacity="0.55" strokeWidth="1.6" strokeDasharray="30 210" className="backdrop-flow" />
    </>
  );
}
