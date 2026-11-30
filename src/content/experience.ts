import { z } from "zod";
import { RoleSchema, type Role } from "./schema";

const OLD_PAGE = "From the June 2026 page — awaiting confirmation";
const tech = (value: string) => ({ value, status: "unverified" as const, note: "Technology from the June 2026 page — confirm" });
/** Final employment history confirmed 30 Nov 2026: CIBL Aug 2018 – Sep 2021, GoZayaan Sep 2021 – Present. */
const OWNER = "Confirmed by Biswajit, 30 Nov 2026 (final employment history)";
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
    title: { value: "Senior Software Engineer — iOS", status: "verified", note: OWNER },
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
    company: { value: "CIBL Technology Consultants Ltd.", status: "verified", note: OWNER },
    about: {
      value: "[One-line description of CIBL Technology Consultants]",
      status: "missing",
    },
    title: {
      value: "iOS Engineering",
      status: "verified",
      note: "Neutral role description per Biswajit's launch brief (30 Nov 2026); exact historical title pending",
    },
    start: { value: "Aug 2018", status: "verified", note: OWNER },
    end: { value: "Sep 2021", status: "verified", note: OWNER },
    location: { value: "Dhaka, Bangladesh", status: "unverified", note: BRIEF },
    highlights: [
      { value: "iOS apps for Bangladeshi banking clients, including MyPrime, NBLiPower and NRBC PLANET", status: "unverified", note: OLD_PAGE },
      { value: "MVVM + Coordinator architecture across client projects", status: "unverified", note: OLD_PAGE },
      { value: "QR payments and NPSB / BEFTN / RTGS fund transfers", status: "unverified", note: OLD_PAGE },
      { value: "Encrypted API communication, liveness check and biometric login", status: "unverified", note: OLD_PAGE },
    ],
    stack: ["Swift", "UIKit", "Alamofire", "Core Data"].map(tech),
  },
]);
