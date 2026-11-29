import { z } from "zod";
import { ProjectSchema, type Project } from "./schema";

const OLD_PAGE = "From the June 2026 page — awaiting confirmation";
const NO_CONTENT = "No content yet — development placeholder";
const DISCLOSURE =
  "Screens are illustrative wireframes, not the production app. Names, logos and screenshots await usage permission.";

export const projects: Project[] = z.array(ProjectSchema).parse([
  {
    slug: "gozayaan",
    name: { value: "GoZayaan", status: "unverified" },
    tagline: {
      value: "Flights, hotels and travel, booked in a few taps.",
      status: "unverified",
      note: "Draft tagline",
    },
    domain: "travel",
    accent: "#3d7bff",
    context: { value: "GoZayaan · current role", status: "unverified" },
    markets: {
      value: "Bangladesh · Singapore · Malaysia",
      status: "unverified",
      note: OLD_PAGE,
    },
    contributions: [
      {
        value: "Biometric ECDSA authentication via the Secure Enclave",
        status: "unverified",
        note: OLD_PAGE,
      },
      {
        value: "Deep-link routing for universal links and campaign attribution",
        status: "unverified",
        note: OLD_PAGE,
      },
      {
        value:
          "Flight-listing sort rules with region-specific carrier priority",
        status: "unverified",
        note: OLD_PAGE,
      },
    ],
    stack: ["Swift", "UIKit", "Combine", "MVVM"],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "hometown",
    name: {
      value: "Hometown",
      status: "unverified",
      note: "Confirm public product name and capitalisation",
    },
    tagline: {
      value: "Remittance and travel for people living away from home.",
      status: "unverified",
      note: "Draft tagline",
    },
    domain: "remittance",
    accent: "#ff9f0a",
    context: {
      value: "[employer / client]",
      status: "missing",
      note: "Which company was Hometown built under?",
    },
    markets: {
      value: "Singapore · Malaysia",
      status: "unverified",
      note: OLD_PAGE,
    },
    contributions: [
      {
        value: "Malaysian payment methods: FPX, DuitNow and Touch 'n Go",
        status: "unverified",
        note: OLD_PAGE,
      },
      { value: "KYC onboarding flow", status: "unverified", note: OLD_PAGE },
      { value: "Biometric ECDSA login", status: "unverified", note: OLD_PAGE },
    ],
    stack: ["Swift", "UIKit", "Combine"],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "hometown-loan",
    name: { value: "Hometown Loan", status: "unverified" },
    tagline: {
      value: "A focused lending experience, connected to Hometown.",
      status: "unverified",
      note: "Draft tagline",
    },
    domain: "lending",
    accent: "#30d158",
    context: { value: "[employer / client]", status: "missing" },
    markets: {
      value: "Singapore · Malaysia",
      status: "unverified",
      note: OLD_PAGE,
    },
    contributions: [
      {
        value: "Hybrid SwiftUI + UIKit architecture using Combine",
        status: "unverified",
        note: OLD_PAGE,
      },
      {
        value: "Deep link back into Hometown after successful repayment",
        status: "unverified",
        note: OLD_PAGE,
      },
    ],
    stack: ["Swift", "SwiftUI", "UIKit", "Combine"],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "nrbc-planet",
    name: { value: "NRBC Planet", status: "unverified" },
    tagline: {
      value: "Everyday banking for NRBC Bank customers.",
      status: "unverified",
      note: "Draft tagline",
    },
    domain: "banking",
    accent: "#bf5af2",
    context: {
      value: "CIBL Technology Consultants · client project",
      status: "unverified",
    },
    markets: { value: "Bangladesh", status: "unverified" },
    contributions: [
      {
        value: "Liveness check during onboarding",
        status: "unverified",
        note: OLD_PAGE,
      },
      {
        value: "Biometric login and PIN management",
        status: "unverified",
        note: OLD_PAGE,
      },
      { value: "Fund-transfer suite", status: "unverified", note: OLD_PAGE },
    ],
    stack: ["Swift", "UIKit", "Alamofire"],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "shahjalal-touchpay",
    name: {
      value: "ShahjalalTouchPay",
      status: "unverified",
      note: "Confirm public product name",
    },
    tagline: {
      value: "[One-line description]",
      status: "missing",
      note: NO_CONTENT,
    },
    domain: "payments",
    accent: "#00c7be",
    context: { value: "[employer / client]", status: "missing" },
    markets: { value: "Bangladesh", status: "unverified" },
    contributions: [
      { value: "[Verified contribution]", status: "missing", note: NO_CONTENT },
    ],
    stack: ["Swift"],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "myprime",
    name: {
      value: "MyPrime",
      status: "unverified",
      note: "Confirm public product name",
    },
    tagline: {
      value: "[One-line description]",
      status: "missing",
      note: NO_CONTENT,
    },
    domain: "banking",
    accent: "#ff375f",
    context: {
      value: "CIBL Technology Consultants · client project",
      status: "unverified",
      note: "Assumed from the June 2026 'PrimeBank' mention",
    },
    markets: { value: "Bangladesh", status: "unverified" },
    contributions: [
      { value: "[Verified contribution]", status: "missing", note: NO_CONTENT },
    ],
    stack: ["Swift"],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "national-bank",
    name: {
      value: "National Bank PLC",
      status: "unverified",
      note: "Same app as 'NBL iPower'?",
    },
    tagline: {
      value: "Retail banking, transfers and QR payments.",
      status: "unverified",
      note: "Draft tagline",
    },
    domain: "banking",
    accent: "#64d2ff",
    context: {
      value: "CIBL Technology Consultants · client project",
      status: "unverified",
    },
    markets: { value: "Bangladesh", status: "unverified" },
    contributions: [
      { value: "QR payments", status: "unverified", note: OLD_PAGE },
      {
        value: "NPSB / BEFTN / RTGS transfers and beneficiary management",
        status: "unverified",
        note: OLD_PAGE,
      },
      {
        value: "Fixed-deposit open and close flows",
        status: "unverified",
        note: OLD_PAGE,
      },
    ],
    stack: ["Swift", "UIKit", "Alamofire"],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
]);
