import { z } from "zod";
import { ProjectSchema, type Project } from "./schema";

const OLD = "From the June 2026 page — awaiting confirmation";
const DRAFT = "Drafted copy — provisional until reviewed";
const DISCLOSURE =
  "Screens are illustrative wireframes, not the production app. Product names, logos and screenshots await usage permission.";
const CHECKED = "2026-11-30";
/** Owner's clarification of 30 Nov 2026 (project list, employers, bank names). */
const OWNER = "Confirmed by Biswajit, 30 Nov 2026";
const BRAND = "Name from your 30 Nov 2026 list — publication waits on branding permission";
const client = (value: string, extra = "") => ({ value, status: "unverified" as const, note: `${BRAND}${extra}` });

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
    product: (p: { listedAs: string; publisher: string; industry: string; platforms: string; summary: string; features: string[] }) => ({
      appStoreName: fact(p.listedAs),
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

/** Order follows Biswajit's list of 30 Nov 2026: the GoZayaan family, then banking applications. */
export const projects: Project[] = z.array(ProjectSchema).parse([
  {
    slug: "gozayaan",
    name: { value: "GoZayaan", status: "unverified", note: BRAND },
    tagline: draft("Flights, hotels and travel, booked in a few taps."),
    domain: "travel",
    category: "travel-tech",
    accent: "#3d7bff",
    employer: { value: "gozayaan", status: "verified", note: OWNER },
    context: { value: "GoZayaan", status: "unverified", note: BRAND },
    markets: old("Bangladesh · Singapore · Malaysia"),
    ...caseStudyGaps,
    contributions: [
      old("Biometric ECDSA authentication via the Secure Enclave"),
      old("Deep-link routing for universal links and campaign attribution"),
      old("Flight-listing sort rules with region-specific carrier priority"),
    ],
    appStore: gz.appStore,
    product: gz.product({
      listedAs: "GoZayaan",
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
    name: { value: "Hometown", status: "unverified", note: `${BRAND}. App Store name: 'Hometown - Remittance & More'.` },
    tagline: draft("Remittance and travel for people living away from home."),
    domain: "remittance",
    category: "fintech",
    accent: "#ff9f0a",
    employer: { value: "gozayaan", status: "verified", note: `${OWNER}: Hometown is a GoZayaan project` },
    context: { value: "GoZayaan", status: "unverified", note: BRAND },
    markets: old("Singapore · Malaysia"),
    ...caseStudyGaps,
    contributions: [
      old("Malaysian payment methods: FPX, DuitNow and Touch 'n Go"),
      old("KYC onboarding flow"),
      old("Biometric ECDSA login"),
    ],
    appStore: ht.appStore,
    product: ht.product({
      listedAs: "Hometown - Remittance & More",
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
    name: { value: "Hometown Loan", status: "unverified", note: BRAND },
    tagline: draft("A focused lending experience for migrant workers."),
    domain: "lending",
    category: "fintech",
    accent: "#30d158",
    employer: { value: "gozayaan", status: "verified", note: `${OWNER}: Hometown Loan is a GoZayaan project` },
    context: { value: "GoZayaan", status: "unverified", note: BRAND },
    markets: old("Singapore · Malaysia"),
    ...caseStudyGaps,
    contributions: [
      old("Hybrid SwiftUI + UIKit architecture using Combine"),
      old("Deep link back into Hometown after successful repayment"),
    ],
    appStore: hl.appStore,
    product: hl.product({
      listedAs: "Hometown Loan",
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
    name: { value: "MyPrime", status: "unverified", note: `${BRAND}. Matches the App Store name.` },
    tagline: draft("Prime Bank's accounts, cards and payments in one app."),
    domain: "banking",
    category: "digital-banking",
    accent: "#ff375f",
    employer: { value: "cibl", status: "unverified", note: "Assumed from the June 2026 'PrimeBank' mention — your 30 Nov list does not name the employer; confirm" },
    context: client("Prime Bank PLC", ". App Store seller: Prime Bank Limited."),
    markets: { value: "Bangladesh", status: "unverified" },
    ...caseStudyGaps,
    contributions: [missing("Verified contribution")],
    appStore: { value: MYPRIME_URL, status: "verified", note: "Provided by Biswajit, 30 Nov 2026" },
    product: mp.product({
      listedAs: "MyPrime",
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
    slug: "iconnect",
    name: {
      value: "iConnect",
      status: "unverified",
      note: "Your name for it. No app called 'iConnect' exists on the App Store or in web results (checked 30 Nov 2026); Shimanto Bank's app is listed as 'Connect Internet Banking' (bundle com.shimantobank.connect). Confirm which name to show.",
    },
    tagline: draft("Internet banking for Shimanto Bank customers."),
    domain: "banking",
    category: "digital-banking",
    accent: "#ffd60a",
    employer: { value: "[employer]", status: "missing", note: "Which company was iConnect built under? Not assumed." },
    context: client("Shimanto Bank PLC", ". App Store seller: SHIMANTO BANK LIMITED."),
    markets: { value: "Bangladesh", status: "unverified" },
    ...caseStudyGaps,
    contributions: [missing("Verified contribution")],
    appStore: {
      ...sb.appStore,
      note: "Assumed to be iConnect because it is Shimanto Bank's only internet-banking app (the other, EasyAccount, is eKYC account opening). Confirm.",
    },
    product: sb.product({
      listedAs: "Connect Internet Banking",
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
    slug: "nbl-ipower",
    name: {
      value: "NBL iPower",
      status: "unverified",
      note: `${BRAND}. App Store name is 'NBL Apps'; its description writes the product as 'NBLiPower' (no space). Confirm spacing.`,
    },
    tagline: draft("Retail banking, transfers and QR payments."),
    domain: "banking",
    category: "digital-banking",
    accent: "#64d2ff",
    employer: {
      value: "cibl",
      status: "unverified",
      note: `${OLD}; your 30 Nov list does not name the employer. (The public bundle id is com.cibl.NBL-iPower — not treated as confirmation.)`,
    },
    context: client("National Bank PLC", ". App Store seller: National Bank Limited."),
    markets: { value: "Bangladesh", status: "unverified" },
    ...caseStudyGaps,
    contributions: [
      old("QR payments"),
      old("NPSB / BEFTN / RTGS transfers and beneficiary management"),
      old("Fixed-deposit open and close flows"),
    ],
    appStore: nbl.appStore,
    product: nbl.product({
      listedAs: "NBL Apps",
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
  {
    slug: "nrbc-planet",
    name: { value: "NRBC Planet", status: "unverified", note: `${BRAND}. The App Store writes it 'NRBC PLANET'.` },
    tagline: draft("Everyday banking for NRBC Bank customers."),
    domain: "banking",
    category: "digital-banking",
    accent: "#bf5af2",
    employer: { value: "cibl", status: "unverified", note: `${OLD}; your 30 Nov list does not name the employer` },
    context: client("NRBC Bank PLC", ". App Store seller: NRB Commercial Bank Limited."),
    markets: { value: "Bangladesh", status: "unverified" },
    ...caseStudyGaps,
    contributions: [
      old("Liveness check during onboarding"),
      old("Biometric login and PIN management"),
      old("Fund-transfer suite"),
    ],
    appStore: nrbc.appStore,
    product: nrbc.product({
      listedAs: "NRBC PLANET",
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
    name: { value: "ShahjalalTouchPay", status: "unverified", note: `${BRAND}. Matches the App Store name.` },
    tagline: draft("Mobile banking and payments for Shahjalal Islami Bank."),
    domain: "payments",
    category: "digital-banking",
    accent: "#00c7be",
    employer: { value: "[employer]", status: "missing", note: "Which company was ShahjalalTouchPay built under? Not assumed." },
    context: client("Shahjalal Islami Bank PLC", ". App Store seller: Shahjalal Islami Bank Limited."),
    markets: { value: "Bangladesh", status: "unverified" },
    ...caseStudyGaps,
    contributions: [missing("Verified contribution")],
    appStore: sj.appStore,
    product: sj.product({
      listedAs: "ShahjalalTouchPay",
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
]);
