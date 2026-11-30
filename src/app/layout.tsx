import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Instrument_Serif } from "next/font/google";
import { PreviewBanner } from "@/components/content/claim";
import { MotionProvider } from "@/components/motion-provider";
import { Footer } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { ThemeScript } from "@/components/theme/theme-script";
import { profile } from "@/content/profile";
import { publicProfile, publicSections } from "@/content/public";
import { isContentPreview, show } from "@/content/visibility";
import "./globals.css";

// All three families are SIL Open Font License; next/font self-hosts them at build time.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
// Mono and serif are accents (code, numbers, pull quotes) and never the LCP: no preload, so they
// don't compete with the hero for bandwidth on slow connections.
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
  preload: false,
});
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
  preload: false,
});

// Metadata goes through the same verification gate as page content.
const name = show(profile.name) ?? "Portfolio";
const title = show(profile.title);
const location = show(profile.location);

export const metadata: Metadata = {
  metadataBase: new URL("https://bswjtbanik.github.io"),
  title: {
    default: title ? `${name} — ${title}` : name,
    template: `%s — ${name}`,
  },
  description:
    [name, title, location && `based in ${location}`]
      .filter(Boolean)
      .join(", ") || undefined,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
    { media: "(prefers-color-scheme: light)", color: "#fbfbfd" },
  ],
};

const publicName = publicProfile().name?.text;
const brand = publicName ? publicName.split(/\s+/).map((w) => w[0]).join("") : "Portfolio";
const sections = publicSections();

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrains.variable} ${instrument.variable}`}
    >
      <head>
        <ThemeScript />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <MotionProvider>
          <Nav brand={brand} sections={sections} />
          {children}
          <Footer sections={sections} />
          {isContentPreview ? <PreviewBanner /> : null}
        </MotionProvider>
      </body>
    </html>
  );
}
