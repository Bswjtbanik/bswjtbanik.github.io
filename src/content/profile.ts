import { EducationSchema, ProfileSchema, type Education, type Profile } from "./schema";

/** Supplied by Biswajit in the launch brief of 30 Nov 2026. */
const LAUNCH = "Provided by Biswajit, 30 Nov 2026 (launch brief)";

export const profile: Profile = ProfileSchema.parse({
  name: { value: "Biswajit Banik", status: "verified", note: LAUNCH },
  title: { value: "Senior Software Engineer — iOS", status: "verified", note: LAUNCH },
  experienceYears: { value: "8+", status: "verified", note: LAUNCH },
  location: { value: "Dhaka, Bangladesh", status: "verified", note: LAUNCH },
  currentCompany: { value: "GoZayaan", status: "verified", note: "Confirmed by Biswajit, 30 Nov 2026 (final employment history)" },
  previousCompany: { value: "CIBL Technology Consultants Ltd.", status: "verified", note: "Confirmed by Biswajit, 30 Nov 2026 (final employment history)" },
  github: { value: "https://github.com/Bswjtbanik", status: "verified", note: LAUNCH },
  linkedin: { value: "https://www.linkedin.com/in/biswajit-banik-1b418972", status: "verified", note: LAUNCH },
  email: { value: "bswjtbanik@gmail.com", status: "verified", note: "Provided by Biswajit as the public contact email, 30 Nov 2026" },
  availability: { value: "Open to international opportunities", status: "verified", note: LAUNCH },
});

export const education: Education = EducationSchema.parse({
  institution: { value: "American International University-Bangladesh (AIUB)", status: "verified", note: LAUNCH },
  degree: { value: "Bachelor of Science in Computer Science and Engineering", status: "verified", note: LAUNCH },
  period: { value: "[Graduation year]", status: "missing", note: "Omitted until available (launch brief)" },
});
