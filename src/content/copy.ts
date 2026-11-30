import { z } from "zod";
import { StringClaim } from "./schema";

/**
 * Drafted marketing copy. Not factual claims, but the owner wants to review the actual text,
 * so it goes through the same gate: hidden in production until marked verified.
 */
const DRAFT = "Drafted copy — provisional until reviewed";
const d = (value: string) => ({ value, status: "unverified" as const, note: DRAFT });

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
    heroLines: [d("iOS,"), d("engineered"), d("for trust.")],
    heroSummary: d(
      "I design and build iOS apps for travel, remittance and banking — products where trust, security and craft matter as much as features.",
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
