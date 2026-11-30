import { z } from "zod";
import { RoleSchema, type Role } from "./schema";

const OLD_PAGE = "From the June 2026 page — awaiting confirmation";
const tech = (value: string) => ({ value, status: "unverified" as const, note: "Technology from the June 2026 page — confirm" });
const OWNER = "Confirmed by Biswajit, 30 Nov 2026 (GoZayaan — September 2021 to Present)";
const BRIEF = "Owner's working profile (Nov 2026 brief) — awaiting final confirmation";

export const experience: Role[] = z.array(RoleSchema).parse([
  {
    id: "gozayaan",
    company: { value: "GoZayaan", status: "verified", note: OWNER },
    about: {
      value: "[One-line description of GoZayaan]",
      status: "missing",
      note: "How would you like GoZayaan described?",
    },
    title: { value: "Senior Software Engineer — iOS", status: "unverified", note: BRIEF },
    start: { value: "Sep 2021", status: "verified", note: OWNER },
    end: { value: "Present", status: "verified", note: OWNER },
    location: { value: "Dhaka, Bangladesh", status: "unverified", note: BRIEF },
    highlights: [
      { value: "Malaysia market expansion: MYR currency and local payment methods (FPX, DuitNow, Touch 'n Go)", status: "unverified", note: OLD_PAGE },
      { value: "Biometric ECDSA (P-256) authentication backed by the Secure Enclave", status: "unverified", note: OLD_PAGE },
      { value: "Deep-link routing across universal links and a custom URL scheme", status: "unverified", note: OLD_PAGE },
      { value: "Multi-target Xcode builds for staging, development and production", status: "unverified", note: OLD_PAGE },
      { value: "iOS hiring, take-home task design and code reviews", status: "unverified", note: `${OLD_PAGE} — leadership claim, confirm wording` },
    ],
    stack: ["Swift", "UIKit", "SwiftUI", "Combine", "MVVM"].map(tech),
  },
  {
    id: "cibl",
    company: { value: "CIBL Technology Consultants Ltd.", status: "unverified", note: BRIEF },
    about: {
      value: "[One-line description of CIBL Technology Consultants]",
      status: "missing",
    },
    title: { value: "iOS App Developer", status: "unverified", note: "Title from the June 2026 page; confirm and add any promotions" },
    start: { value: "Aug 2018", status: "unverified", note: BRIEF },
    end: { value: "Sep 2025", status: "unverified", note: `${BRIEF}. OVERLAP: GoZayaan starts Sep 2021, so the two roles overlap by four years. Confirm before publishing; not adjusted.` },
    location: { value: "Dhaka, Bangladesh", status: "unverified", note: BRIEF },
    highlights: [
      { value: "iOS apps for Bangladeshi banks, including NRBC Planet, National Bank PLC and Prime Bank", status: "unverified", note: OLD_PAGE },
      { value: "MVVM + Coordinator architecture across client projects", status: "unverified", note: OLD_PAGE },
      { value: "QR payments and NPSB / BEFTN / RTGS fund transfers", status: "unverified", note: OLD_PAGE },
      { value: "Encrypted API communication, liveness check and biometric login", status: "unverified", note: OLD_PAGE },
    ],
    stack: ["Swift", "UIKit", "Alamofire", "Core Data"].map(tech),
  },
]);
