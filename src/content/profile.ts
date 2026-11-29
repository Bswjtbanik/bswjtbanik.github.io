import { ProfileSchema, type Profile } from "./schema";

const OWNER_BRIEF =
  "Owner's working profile (Nov 2026 brief) — awaiting final confirmation";

export const profile: Profile = ProfileSchema.parse({
  name: { value: "Biswajit Banik", status: "unverified", note: OWNER_BRIEF },
  title: {
    value: "Senior Software Engineer — iOS",
    status: "unverified",
    note: OWNER_BRIEF,
  },
  experienceYears: { value: "8+", status: "unverified", note: OWNER_BRIEF },
  location: {
    value: "Dhaka, Bangladesh",
    status: "unverified",
    note: OWNER_BRIEF,
  },
  currentCompany: {
    value: "GoZayaan",
    status: "unverified",
    note: OWNER_BRIEF,
  },
  previousCompany: {
    value: "CIBL Technology Consultants Ltd.",
    status: "unverified",
    note: OWNER_BRIEF,
  },
  education: {
    value: "BSc in Computer Science and Engineering, AIUB",
    status: "unverified",
    note: `${OWNER_BRIEF}. Graduation year missing.`,
  },
  github: {
    value: "https://github.com/Bswjtbanik",
    status: "unverified",
    note: OWNER_BRIEF,
  },
  linkedin: {
    value: "https://www.linkedin.com/in/biswajit-banik-1b418972",
    status: "unverified",
    note: "From the June 2026 page — confirm it is current",
  },
  email: {
    value: "[public contact email]",
    status: "missing",
    note: "No public email provided",
  },
  summary: {
    value:
      "I design and build iOS apps for travel, remittance and banking — products where trust, security and craft matter as much as features.",
    status: "unverified",
    note: "Draft positioning line written for the prototypes — rewrite or approve",
  },
});
