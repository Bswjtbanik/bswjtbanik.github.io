import type { Claim, Project, Role } from "@/content/schema";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { isPublishable } from "@/content/visibility";
import { coordinatorSnippet, tokenRefreshSnippet } from "@/content/snippets";

/** Generates Swift-flavoured "source files" from the typed content layer. */

const q = (c: Claim<string>) => {
  if (!isPublishable(c)) return "nil";
  const tag =
    c.status === "verified"
      ? ""
      : c.status === "missing"
        ? "  // MISSING"
        : "  // unverified";
  return `"${c.value}"${tag}`;
};

export function profileSource() {
  return `// Profile.swift
// Portfolio

struct Engineer {
    let name     = ${q(profile.name)}
    let role     = ${q(profile.title)}
    let years    = ${q(profile.experienceYears)}
    let based    = ${q(profile.location)}
    let now      = ${q(profile.currentCompany)}
    let before   = ${q(profile.previousCompany)}
    let degree   = ${q(profile.education)}
    let github   = URL(string: ${q(profile.github)})
}

extension Engineer {
    var openTo: [Role] { [.senior, .staff, .lead] }
}`;
}

const enumCase = (r: Role) =>
  r.company.value
    .replace(/[^A-Za-z ]/g, "")
    .split(" ")
    .map((w, i) =>
      i === 0
        ? w.toLowerCase()
        : w[0]?.toUpperCase() + w.slice(1).toLowerCase(),
    )
    .join("")
    .slice(0, 24);

export function careerSource() {
  const cases = experience
    .map(
      (r) => `    case ${enumCase(r)}
    // ${r.company.value} · ${r.title.value}
    // ${r.start.value} – ${r.end.value}${r.start.status !== "verified" ? "  ⚠︎ dates unverified" : ""}`,
    )
    .join("\n\n");
  return `// Career.swift
// Portfolio

enum Chapter: CaseIterable {
${cases}
}`;
}

const domainType: Record<Project["domain"], string> = {
  travel: ".travel",
  remittance: ".remittance",
  lending: ".lending",
  banking: ".banking",
  payments: ".payments",
};

export function projectSource(p: Project) {
  const contribs = p.contributions
    .filter(isPublishable)
    .map((c) => `        ${q(c)}`)
    .join(",\n");
  const ident = p.slug.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
  return `// ${p.name.value.replace(/\s/g, "")}.swift
// ${p.disclosure}

let ${ident} = App(
    name: ${q(p.name)},
    domain: ${domainType[p.domain]},
    markets: ${q(p.markets)},
    stack: [${p.stack.map((s) => `.${s.replace(/\W/g, "").replace(/^./, (c) => c.toLowerCase())}`).join(", ")}]
)

${ident}.contributions = [
${contribs}
]`;
}

export const engineeringFiles = {
  "MVVMCoordinator.swift": `// MVVMCoordinator.swift
// Original illustrative example

${coordinatorSnippet}`,
  "TokenRefresh.swift": `// TokenRefresh.swift
// Original illustrative example

${tokenRefreshSnippet}`,
};
