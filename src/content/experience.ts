import { z } from "zod";
import { RoleSchema, type Role } from "./schema";

const OLD_PAGE = "From the June 2026 page — awaiting confirmation";

export const experience: Role[] = z.array(RoleSchema).parse([
  {
    company: { value: "GoZayaan", status: "unverified" },
    title: { value: "Senior Software Engineer — iOS", status: "unverified" },
    start: {
      value: "Jul 2022",
      status: "unverified",
      note: "CONFLICT: overlaps the CIBL working dates (Aug 2018 – Sep 2025). Confirm the GoZayaan start date.",
    },
    end: { value: "Present", status: "unverified" },
    location: { value: "Dhaka, Bangladesh", status: "unverified" },
    highlights: [
      {
        value:
          "Malaysia market expansion: MYR currency and local payment methods (FPX, DuitNow, Touch 'n Go)",
        status: "unverified",
        note: OLD_PAGE,
      },
      {
        value:
          "Biometric ECDSA (P-256) authentication backed by the Secure Enclave",
        status: "unverified",
        note: OLD_PAGE,
      },
      {
        value:
          "Deep-link routing across universal links and a custom URL scheme",
        status: "unverified",
        note: OLD_PAGE,
      },
      {
        value:
          "Multi-target Xcode builds for staging, development and production",
        status: "unverified",
        note: OLD_PAGE,
      },
      {
        value: "iOS hiring, take-home task design and code reviews",
        status: "unverified",
        note: `${OLD_PAGE} — leadership claim, confirm wording`,
      },
    ],
    stack: ["Swift", "UIKit", "SwiftUI", "Combine", "MVVM"],
  },
  {
    company: {
      value: "CIBL Technology Consultants Ltd.",
      status: "unverified",
    },
    title: {
      value: "iOS App Developer",
      status: "unverified",
      note: "Title from the June 2026 page; confirm and add any promotions",
    },
    start: {
      value: "Aug 2018",
      status: "unverified",
      note: "Owner's working date",
    },
    end: {
      value: "Sep 2025",
      status: "unverified",
      note: "Owner's working date — June 2026 page said Jul 2022",
    },
    location: { value: "Dhaka, Bangladesh", status: "unverified" },
    highlights: [
      {
        value:
          "iOS apps for Bangladeshi banks, including NRBC Planet, National Bank PLC and Prime Bank",
        status: "unverified",
        note: OLD_PAGE,
      },
      {
        value: "MVVM + Coordinator architecture across client projects",
        status: "unverified",
        note: OLD_PAGE,
      },
      {
        value: "QR payments and NPSB / BEFTN / RTGS fund transfers",
        status: "unverified",
        note: OLD_PAGE,
      },
      {
        value:
          "Encrypted API communication, liveness check and biometric login",
        status: "unverified",
        note: OLD_PAGE,
      },
    ],
    stack: ["Swift", "UIKit", "Alamofire", "Core Data"],
  },
]);
