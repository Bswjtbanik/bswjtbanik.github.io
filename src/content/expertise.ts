import { z } from "zod";
import { ExpertiseGroupSchema, type ExpertiseGroup } from "./schema";

const OLD = "Listed on the June 2026 page — keep only what you would defend in an interview";
const DRAFT = "Drafted copy — provisional until reviewed";

const s = (value: string) => ({ value, status: "unverified" as const, note: OLD });
const d = (value: string) => ({ value, status: "unverified" as const, note: DRAFT });

export const expertise: ExpertiseGroup[] = z.array(ExpertiseGroupSchema).parse([
  {
    id: "swift",
    title: "Swift & UI",
    summary: d("Native UI in UIKit and SwiftUI, from layout to interaction detail."),
    items: [s("Swift"), s("UIKit"), s("SwiftUI"), s("Combine"), s("Core Data"), s("Objective-C")],
  },
  {
    id: "architecture",
    title: "Architecture",
    summary: d("Structures that keep large apps changeable."),
    items: [s("MVVM"), s("Coordinator pattern"), s("Clean Architecture"), s("Dependency injection")],
  },
  {
    id: "security",
    title: "Security",
    summary: d("Protecting money and identity on the device and on the wire."),
    items: [s("Secure Enclave"), s("ECDSA (P-256)"), s("Biometric authentication"), s("AES encryption"), s("Certificate pinning")],
  },
  {
    id: "payments",
    title: "Payments & fintech",
    summary: d("Payment gateways, transfers and QR flows across markets."),
    items: [s("QR payments"), s("NPSB / BEFTN / RTGS"), s("FPX · DuitNow · Touch 'n Go"), s("KYC onboarding")],
  },
  {
    id: "integrations",
    title: "SDKs & integrations",
    summary: d("Third-party SDKs wired in cleanly, behind our own interfaces."),
    items: [s("Alamofire"), s("Adjust"), s("Freshchat"), s("CleverTap"), s("Universal links")],
  },
  {
    id: "delivery",
    title: "Delivery",
    summary: d("Getting builds to testers and the App Store reliably."),
    items: [s("Multi-target Xcode builds"), s("TestFlight"), s("App Store Connect"), s("Git"), s("Code review")],
  },
]);
