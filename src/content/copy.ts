import { z } from "zod";
import { StringClaim } from "./schema";

/**
 * Drafted marketing copy. Not factual claims, but the owner wants to review the actual text,
 * so it goes through the same gate: hidden in production until marked verified.
 */
const DRAFT = "Drafted copy — provisional until reviewed";
const d = (value: string) => ({ value, status: "unverified" as const, note: DRAFT });
/** Copy supplied word-for-word by Biswajit in the launch brief (30 Nov 2026). */
const own = (value: string) => ({ value, status: "verified" as const, note: "Provided by Biswajit, 30 Nov 2026 (launch brief)" });

export const copy = z
  .object({
    heroLines: z.array(StringClaim),
    heroSummary: StringClaim,
    workIntro: StringClaim,
    expertiseIntro: StringClaim,
    engineeringIntro: StringClaim,
    journeyIntro: StringClaim,
    labIntro: StringClaim,
    contactLine: StringClaim,
  })
  .parse({
    // "Engineering exceptional mobile experiences." — one claim per displayed line.
    heroLines: [own("Engineering"), own("exceptional"), own("mobile"), own("experiences.")],
    heroSummary: own(
      "Senior iOS Engineer with 8+ years of professional experience across travel technology, fintech, and digital banking.",
    ),
    workIntro: d("Eight products across travel technology, fintech and digital banking, used by people moving money and moving countries."),
    expertiseIntro: d("The toolkit behind the work — deep in native iOS, careful with security, pragmatic about delivery."),
    engineeringIntro: d(
      "Original, interactive walkthroughs of the patterns I reach for. Step through them, then open the Lab for the source.",
    ),
    journeyIntro: d("From banking platforms for Bangladesh's banks to a travel and remittance product across three markets."),
    labIntro: d("An Xcode-inspired playground of patterns, visualised. Every example is original — none of it is employer code."),
    contactLine: d("Open to conversations about senior, staff and lead iOS roles."),
  });
