import { z } from "zod";
import { ProjectSchema, type Project } from "./schema";

const OLD = "From the June 2026 page — awaiting confirmation";
const DRAFT = "Drafted copy — provisional until reviewed";
const DISCLOSURE =
  "Screens are illustrative wireframes, not the production app. Product names, logos and screenshots await usage permission.";

const old = (value: string) => ({ value, status: "unverified" as const, note: OLD });
const draft = (value: string) => ({ value, status: "unverified" as const, note: DRAFT });
const missing = (label: string, note?: string) => ({ value: `[${label}]`, status: "missing" as const, note });

/** Fields every case study needs from Biswajit; none are inferred. */
const caseStudyGaps = {
  role: missing("Your role on this project"),
  period: missing("When you worked on it"),
  overview: missing("Two or three sentences on the product and your scope"),
  challenges: [{ title: missing("Engineering challenge"), detail: missing("What made it hard and how you approached it (non-confidential)") }],
  outcome: missing("Verifiable outcome, if any can be shared"),
  appStore: missing("Public App Store link"),
};

export const projects: Project[] = z.array(ProjectSchema).parse([
  {
    slug: "gozayaan",
    name: { value: "GoZayaan", status: "unverified" },
    tagline: draft("Flights, hotels and travel, booked in a few taps."),
    domain: "travel",
    accent: "#3d7bff",
    employer: { value: "gozayaan", status: "unverified" },
    context: { value: "GoZayaan · current role", status: "unverified" },
    markets: old("Bangladesh · Singapore · Malaysia"),
    ...caseStudyGaps,
    contributions: [
      old("Biometric ECDSA authentication via the Secure Enclave"),
      old("Deep-link routing for universal links and campaign attribution"),
      old("Flight-listing sort rules with region-specific carrier priority"),
    ],
    stack: ["Swift", "UIKit", "Combine", "MVVM"],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "hometown",
    name: { value: "Hometown", status: "unverified", note: "Confirm public product name and capitalisation" },
    tagline: draft("Remittance and travel for people living away from home."),
    domain: "remittance",
    accent: "#ff9f0a",
    employer: { value: "[employer]", status: "missing", note: "Which company was Hometown built under?" },
    context: missing("Company / client"),
    markets: old("Singapore · Malaysia"),
    ...caseStudyGaps,
    contributions: [
      old("Malaysian payment methods: FPX, DuitNow and Touch 'n Go"),
      old("KYC onboarding flow"),
      old("Biometric ECDSA login"),
    ],
    stack: ["Swift", "UIKit", "Combine"],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "hometown-loan",
    name: { value: "Hometown Loan", status: "unverified" },
    tagline: draft("A focused lending experience, connected to Hometown."),
    domain: "lending",
    accent: "#30d158",
    employer: { value: "[employer]", status: "missing" },
    context: missing("Company / client"),
    markets: old("Singapore · Malaysia"),
    ...caseStudyGaps,
    contributions: [
      old("Hybrid SwiftUI + UIKit architecture using Combine"),
      old("Deep link back into Hometown after successful repayment"),
    ],
    stack: ["Swift", "SwiftUI", "UIKit", "Combine"],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "nrbc-planet",
    name: { value: "NRBC Planet", status: "unverified" },
    tagline: draft("Everyday banking for NRBC Bank customers."),
    domain: "banking",
    accent: "#bf5af2",
    employer: { value: "cibl", status: "unverified", note: OLD },
    context: { value: "CIBL Technology Consultants · client project", status: "unverified", note: OLD },
    markets: { value: "Bangladesh", status: "unverified" },
    ...caseStudyGaps,
    contributions: [
      old("Liveness check during onboarding"),
      old("Biometric login and PIN management"),
      old("Fund-transfer suite"),
    ],
    stack: ["Swift", "UIKit", "Alamofire"],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "shahjalal-touchpay",
    name: { value: "ShahjalalTouchPay", status: "unverified", note: "Confirm public product name" },
    tagline: missing("One-line description"),
    domain: "payments",
    accent: "#00c7be",
    employer: { value: "[employer]", status: "missing" },
    context: missing("Company / client"),
    markets: { value: "Bangladesh", status: "unverified" },
    ...caseStudyGaps,
    contributions: [missing("Verified contribution")],
    stack: ["Swift"],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "myprime",
    name: { value: "MyPrime", status: "unverified", note: "Confirm public product name" },
    tagline: missing("One-line description"),
    domain: "banking",
    accent: "#ff375f",
    employer: { value: "cibl", status: "unverified", note: "Assumed from the June 2026 'PrimeBank' mention" },
    context: { value: "CIBL Technology Consultants · client project", status: "unverified", note: "Assumed from the June 2026 'PrimeBank' mention" },
    markets: { value: "Bangladesh", status: "unverified" },
    ...caseStudyGaps,
    contributions: [missing("Verified contribution")],
    stack: ["Swift"],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "national-bank",
    name: { value: "National Bank PLC", status: "unverified", note: "Same app as 'NBL iPower'?" },
    tagline: draft("Retail banking, transfers and QR payments."),
    domain: "banking",
    accent: "#64d2ff",
    employer: { value: "cibl", status: "unverified", note: OLD },
    context: { value: "CIBL Technology Consultants · client project", status: "unverified", note: OLD },
    markets: { value: "Bangladesh", status: "unverified" },
    ...caseStudyGaps,
    contributions: [
      old("QR payments"),
      old("NPSB / BEFTN / RTGS transfers and beneficiary management"),
      old("Fixed-deposit open and close flows"),
    ],
    stack: ["Swift", "UIKit", "Alamofire"],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
]);
