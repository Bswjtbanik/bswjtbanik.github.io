import type { z } from "zod";
import type { ProjectCategory, ProjectDomain } from "@/content/schema";

type Category = z.infer<typeof ProjectCategory>;
type Domain = z.infer<typeof ProjectDomain>;

export const categoryLabel: Record<Category, string> = {
  "travel-tech": "Travel Technology",
  fintech: "Fintech",
  "digital-banking": "Digital Banking",
};

export const categoryOrder: Category[] = ["travel-tech", "fintech", "digital-banking"];

export const domainLabel: Record<Domain, string> = {
  travel: "Travel",
  remittance: "Remittance",
  lending: "Lending",
  banking: "Banking",
  payments: "Payments",
};
