import { z } from "zod";
import { ProjectSchema, type Project } from "./schema";

const OLD = "From the June 2026 page — awaiting confirmation";
const DRAFT = "Drafted copy — provisional until reviewed";
const DISCLOSURE =
  "Screens are illustrative wireframes, not the production app. Product names, logos and screenshots await usage permission.";
const CHECKED = "2026-11-30";

const old = (value: string) => ({ value, status: "unverified" as const, note: OLD });
const draft = (value: string) => ({ value, status: "unverified" as const, note: DRAFT });
const tech = (value: string) => ({ value, status: "unverified" as const, note: "Technology from the June 2026 page — confirm you used it on this app" });
const missing = (label: string, note?: string) => ({ value: `[${label}]`, status: "missing" as const, note });

/** Facts about the product taken from its public App Store listing. Never about Biswajit's scope. */
const listing = (url: string) => {
  const note = `App Store listing ${url}, checked ${CHECKED} — confirm before publishing`;
  const fact = (value: string) => ({ value, status: "unverified" as const, note });
  return {
    appStore: { value: url, status: "unverified" as const, note: `Found by research (${CHECKED}) — confirm this is the app you worked on` },
    product: (p: { publisher: string; industry: string; platforms: string; summary: string; features: string[] }) => ({
      publisher: fact(p.publisher),
      industry: fact(p.industry),
      platforms: fact(p.platforms),
      summary: fact(p.summary),
      features: p.features.map(fact),
    }),
  };
};

/** Fields every case study needs from Biswajit; none are inferred from public app features. */
const caseStudyGaps = {
  role: missing("Your role on this project"),
  period: missing("When you worked on it"),
  overview: missing("Two or three sentences on your scope"),
  challenges: [{ title: missing("Engineering challenge"), detail: missing("What made it hard and how you approached it (non-confidential)") }],
  outcome: missing("Verifiable outcome, if any can be shared"),
  architecture: missing("Non-confidential notes on how your part of the app was structured"),
  permissions: {
    branding: missing("Permission to show the product name and logo"),
    screenshots: missing("Permission to use official screenshots"),
  },
};

const IPHONE = "iOS · iPhone";
const IPHONE_IPAD = "iOS · iPhone and iPad";

const gz = listing("https://apps.apple.com/us/app/gozayaan/id1635126688");
const ht = listing("https://apps.apple.com/us/app/hometown-remittance-more/id6443832036");
const hl = listing("https://apps.apple.com/us/app/hometown-loan/id6758653751");
const sb = listing("https://apps.apple.com/us/app/connect-internet-banking/id1513471000");
const nrbc = listing("https://apps.apple.com/us/app/id1473237220");
const sj = listing("https://apps.apple.com/us/app/shahjalaltouchpay/id6745006423");
const nbl = listing("https://apps.apple.com/us/app/nbl-apps/id1529330952");
const MYPRIME_URL = "https://apps.apple.com/us/app/myprime/id1351821868";
const mp = listing(MYPRIME_URL);

/** Order follows Biswajit's project list (30 Nov 2026). */
export const projects: Project[] = z.array(ProjectSchema).parse([
  {
    slug: "gozayaan",
    name: { value: "GoZayaan", status: "unverified" },
    tagline: draft("Flights, hotels and travel, booked in a few taps."),
    domain: "travel",
    category: "travel-tech",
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
    appStore: gz.appStore,
    product: gz.product({
      publisher: "Go Zayaan PTE Limited",
      industry: "Travel",
      platforms: IPHONE,
      summary: "A travel app for searching and booking flights, hotels and tours in one place, with filters to narrow results and card, mobile-banking and mobile-wallet payments.",
      features: ["Flight booking", "Hotel booking", "Tour booking", "Search filters", "Card, mobile banking and mobile wallet payments"],
    }),
    stack: ["Swift", "UIKit", "Combine", "MVVM"].map(tech),
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "hometown",
    name: { value: "Hometown", status: "unverified", note: "App Store name: 'Hometown - Remittance & More'. Confirm the name to show." },
    tagline: draft("Remittance and travel for people living away from home."),
    domain: "remittance",
    category: "fintech",
    accent: "#ff9f0a",
    employer: {
      value: "[employer]",
      status: "missing",
      note: "Which company was Hometown built under? The App Store seller is Go Zayaan PTE Limited, but that is not assumed to be your employment context.",
    },
    context: missing("Company / client"),
    markets: old("Singapore · Malaysia"),
    ...caseStudyGaps,
    contributions: [
      old("Malaysian payment methods: FPX, DuitNow and Touch 'n Go"),
      old("KYC onboarding flow"),
      old("Biometric ECDSA login"),
    ],
    appStore: ht.appStore,
    product: ht.product({
      publisher: "Go Zayaan PTE Limited",
      industry: "Remittance and travel",
      platforms: IPHONE,
      summary: "Built for Bangladeshi migrant workers: send money home to bank or bKash accounts, and search and book flights to and from Bangladesh, in Bangla or English.",
      features: ["Remittance to Bangladeshi bank and bKash accounts", "Flight search and booking", "In-app e-tickets", "Bangla and English interface"],
    }),
    stack: ["Swift", "UIKit", "Combine"].map(tech),
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "hometown-loan",
    name: { value: "Hometown Loan", status: "unverified" },
    tagline: draft("A focused lending experience for migrant workers."),
    domain: "lending",
    category: "fintech",
    accent: "#30d158",
    employer: {
      value: "[employer]",
      status: "missing",
      note: "Which company was Hometown Loan built under? The App Store seller is GO HOMETOWN SDN. BHD.",
    },
    context: missing("Company / client"),
    markets: old("Singapore · Malaysia"),
    ...caseStudyGaps,
    contributions: [
      old("Hybrid SwiftUI + UIKit architecture using Combine"),
      old("Deep link back into Hometown after successful repayment"),
    ],
    appStore: hl.appStore,
    product: hl.product({
      publisher: "GO HOMETOWN SDN. BHD.",
      industry: "Consumer lending",
      platforms: IPHONE,
      summary: "Collateral-free personal loans for migrant workers through partner banks, repaid from abroad via remittance, with application and repayment tracking in the app.",
      features: ["Collateral-free personal loans", "Repayment through in-app remittance", "Application status tracking", "Repayment history"],
    }),
    stack: ["Swift", "SwiftUI", "UIKit", "Combine"].map(tech),
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "myprime",
    name: { value: "MyPrime", status: "unverified", note: "Named in your 30 Nov 2026 project list as 'MyPrime — Prime Bank'; confirm display name and usage permission" },
    tagline: draft("Prime Bank's accounts, cards and payments in one app."),
    domain: "banking",
    category: "digital-banking",
    accent: "#ff375f",
    employer: { value: "cibl", status: "unverified", note: "Assumed from the June 2026 'PrimeBank' mention — confirm" },
    context: { value: "CIBL Technology Consultants · client project", status: "unverified", note: "Assumed from the June 2026 'PrimeBank' mention — confirm" },
    markets: { value: "Bangladesh", status: "unverified" },
    ...caseStudyGaps,
    contributions: [missing("Verified contribution")],
    appStore: { value: MYPRIME_URL, status: "verified", note: "Provided by Biswajit, 30 Nov 2026" },
    product: mp.product({
      publisher: "Prime Bank Limited",
      industry: "Digital banking",
      platforms: IPHONE_IPAD,
      summary: "Prime Bank's banking app for existing customers: accounts, cards, deposits and loans in one view, with transfers, bill payments and service requests.",
      features: [
        "Biometric login",
        "Accounts, cards, deposits and loans with statements",
        "Bank transfers and Bangla QR",
        "Utility and credit-card bill payments",
        "Cheque book, stop-payment and positive-pay requests",
        "Open deposits and apply for loans",
      ],
    }),
    stack: [missing("Technologies you used")],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "shimanto-bank",
    name: { value: "Shimanto Bank App", status: "unverified", note: "Named in your 30 Nov 2026 project list; confirm the public product name" },
    tagline: draft("Internet banking for Shimanto Bank customers."),
    domain: "banking",
    category: "digital-banking",
    accent: "#ffd60a",
    employer: { value: "[employer]", status: "missing", note: "Which company was this built under? Not assumed." },
    context: missing("Company / client"),
    markets: { value: "Bangladesh", status: "unverified" },
    ...caseStudyGaps,
    contributions: [missing("Verified contribution")],
    appStore: {
      ...sb.appStore,
      note: "Shimanto Bank publishes 'Connect Internet Banking' (this link) and 'EasyAccount' (id6479411040, eKYC account opening). Which one did you work on?",
    },
    product: sb.product({
      publisher: "SHIMANTO BANK LIMITED",
      industry: "Digital banking",
      platforms: IPHONE_IPAD,
      summary: "Shimanto Bank's internet banking app, covering account and credit-card management, fund transfers and payments.",
      features: [
        "Account summary",
        "Fund transfers with receipts",
        "Credit-card statements and bill payment",
        "Bangla QR payment",
        "OTP by SMS and email",
        "Deposit opening and utility bills",
      ],
    }),
    stack: [missing("Technologies you used")],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "nrbc-planet",
    name: { value: "NRBC Planet", status: "unverified", note: "App Store name is 'NRBC PLANET'" },
    tagline: draft("Everyday banking for NRBC Bank customers."),
    domain: "banking",
    category: "digital-banking",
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
    appStore: nrbc.appStore,
    product: nrbc.product({
      publisher: "NRB Commercial Bank Limited",
      industry: "Digital banking",
      platforms: IPHONE_IPAD,
      summary: "NRB Commercial Bank's mobile banking app: self-registration with an account or card, balances and statements, and transfers between accounts and cards.",
      features: [
        "Self-registration with liveness check",
        "Balance enquiry and statements",
        "Own-bank, card and BEFTN transfers",
        "Cheque book and stop-cheque requests",
        "Transaction PIN",
        "Products, offers and branch locator",
      ],
    }),
    stack: ["Swift", "UIKit", "Alamofire"].map(tech),
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "shahjalal-touchpay",
    name: { value: "ShahjalalTouchPay", status: "unverified", note: "Confirm public product name" },
    tagline: draft("Mobile banking and payments for Shahjalal Islami Bank."),
    domain: "payments",
    category: "digital-banking",
    accent: "#00c7be",
    employer: { value: "[employer]", status: "missing" },
    context: missing("Company / client"),
    markets: { value: "Bangladesh", status: "unverified" },
    ...caseStudyGaps,
    contributions: [missing("Verified contribution")],
    appStore: sj.appStore,
    product: sj.product({
      publisher: "Shahjalal Islami Bank Limited",
      industry: "Digital banking and payments",
      platforms: IPHONE_IPAD,
      summary: "Shahjalal Islami Bank's mobile banking and payments app: account and card management, transfers to banks and mobile wallets, bills and recharge.",
      features: [
        "BEFTN, RTGS and NPSB transfers",
        "Transfers to mobile wallets",
        "Credit-card management and bill payment",
        "Utility bills and mobile recharge",
        "Biometric login and PIN",
        "QR cash withdrawal",
      ],
    }),
    stack: [missing("Technologies you used")],
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
  {
    slug: "national-bank",
    name: { value: "National Bank PLC", status: "unverified", note: "The App Store app is 'NBL Apps' (NBLiPower). Confirm this is the app and the name to show." },
    tagline: draft("Retail banking, transfers and QR payments."),
    domain: "banking",
    category: "digital-banking",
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
    appStore: nbl.appStore,
    product: nbl.product({
      publisher: "National Bank Limited",
      industry: "Digital banking",
      platforms: IPHONE_IPAD,
      summary: "National Bank's round-the-clock mobile banking app: balances and statements, transfers, bills and recharge, and card controls for account and card holders.",
      features: [
        "Accounts, cards, loans and deposits overview",
        "Transfers within NBL and over NPSB",
        "Utility bills and mobile recharge",
        "OTP security and card lock",
        "Branch and ATM locator",
        "Exchange rates and product applications",
      ],
    }),
    stack: ["Swift", "UIKit", "Alamofire"].map(tech),
    visuals: "illustrative",
    disclosure: DISCLOSURE,
  },
]);
