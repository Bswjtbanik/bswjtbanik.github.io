import { EducationSchema, ProfileSchema, type Education, type Profile } from "./schema";

const BRIEF = "Owner's working profile (Nov 2026 brief) — awaiting final confirmation";

export const profile: Profile = ProfileSchema.parse({
  name: { value: "Biswajit Banik", status: "unverified", note: BRIEF },
  title: { value: "Senior Software Engineer — iOS", status: "unverified", note: BRIEF },
  experienceYears: { value: "8+", status: "unverified", note: BRIEF },
  location: { value: "Dhaka, Bangladesh", status: "unverified", note: BRIEF },
  currentCompany: { value: "GoZayaan", status: "verified", note: "Confirmed by Biswajit, 30 Nov 2026 (final employment history)" },
  previousCompany: { value: "CIBL Technology Consultants Ltd.", status: "verified", note: "Confirmed by Biswajit, 30 Nov 2026 (final employment history)" },
  github: { value: "https://github.com/Bswjtbanik", status: "unverified", note: BRIEF },
  linkedin: {
    value: "https://www.linkedin.com/in/biswajit-banik-1b418972",
    status: "unverified",
    note: "From the June 2026 page — confirm it is current",
  },
  email: { value: "bswjtbanik@gmail.com", status: "verified", note: "Provided by Biswajit as the public contact email, 30 Nov 2026" },
  availability: {
    value: "[Open to Senior, Staff and Lead iOS roles — remote / relocation preferences]",
    status: "missing",
    note: "Confirm what you are open to and where",
  },
});

export const education: Education = EducationSchema.parse({
  institution: { value: "American International University-Bangladesh (AIUB)", status: "unverified", note: BRIEF },
  degree: { value: "BSc in Computer Science and Engineering", status: "unverified", note: BRIEF },
  period: { value: "[Graduation year]", status: "missing", note: "Not provided" },
});
