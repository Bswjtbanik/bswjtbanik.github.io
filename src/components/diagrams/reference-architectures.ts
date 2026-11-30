import type { Project } from "@/content/schema";
import type { FlowSpec } from "./flow-diagram";

/**
 * Generic reference architectures per product domain, shown on case studies. They are original,
 * textbook-level patterns for this kind of app — explicitly NOT the production design of any
 * product listed on this site, and they make no claim about what Biswajit built.
 */
export const referenceArchitectures: Record<Project["domain"], { title: string; spec: FlowSpec }> = {
  travel: {
    title: "Reference architecture for a travel booking app",
    spec: {
      nodes: [
        { id: "ui", label: "Search UI", sub: "View + ViewModel", x: 14, y: 22 },
        { id: "domain", label: "Use cases", sub: "search · fare rules", x: 50, y: 22 },
        { id: "api", label: "Booking API", sub: "typed client", x: 86, y: 22 },
        { id: "pay", label: "Checkout", sub: "payment SDK / web", x: 86, y: 78 },
        { id: "link", label: "Deep links", sub: "router", x: 50, y: 78 },
        { id: "store", label: "Trips", sub: "local cache", x: 14, y: 78 },
      ],
      steps: [
        { from: "ui", to: "domain", title: "Express intent", detail: "The view model turns form input into a search request. Views never talk to the network." },
        { from: "domain", to: "api", title: "Query availability", detail: "Use cases call a typed API client; results are mapped into domain models and sorted by presentation rules." },
        { from: "api", to: "pay", title: "Hand off to checkout", detail: "Payment runs in a dedicated, isolated flow so card data never touches feature code." },
        { from: "pay", to: "link", title: "Return to the app", detail: "A universal link or callback brings the user back; a single router decides which screen to show." },
        { from: "link", to: "store", title: "Keep the trip", detail: "Confirmed bookings are cached so itineraries open instantly and offline." },
      ],
    },
  },
  remittance: {
    title: "Reference architecture for a remittance app",
    spec: {
      nodes: [
        { id: "app", label: "Send flow", sub: "SwiftUI / UIKit", x: 14, y: 22 },
        { id: "kyc", label: "KYC", sub: "identity checks", x: 50, y: 22 },
        { id: "quote", label: "FX quote", sub: "rate + fees", x: 86, y: 22 },
        { id: "rails", label: "Pay-in", sub: "local methods", x: 86, y: 78 },
        { id: "status", label: "Transfer status", sub: "polling / push", x: 50, y: 78 },
        { id: "vault", label: "Keychain", sub: "session · keys", x: 14, y: 78 },
      ],
      steps: [
        { from: "app", to: "kyc", title: "Verify the sender", detail: "Onboarding gates sending behind identity verification, resumable if the user leaves midway." },
        { from: "kyc", to: "quote", title: "Lock a quote", detail: "The app shows the rate, fees and amount received, with an expiry the UI counts down honestly." },
        { from: "quote", to: "rails", title: "Collect funds", detail: "Each local payment method sits behind one protocol, so adding a market adds an adapter, not a rewrite." },
        { from: "rails", to: "status", title: "Track the transfer", detail: "Status is driven by the server; the app reflects it and never assumes success." },
        { from: "status", to: "vault", title: "Protect the session", detail: "Tokens and signing keys live in the Keychain; biometrics unlock them." },
      ],
    },
  },
  lending: {
    title: "Reference architecture for a lending app",
    spec: {
      nodes: [
        { id: "entry", label: "Entry", sub: "deep link", x: 14, y: 22 },
        { id: "elig", label: "Eligibility", sub: "pre-check", x: 50, y: 22 },
        { id: "apply", label: "Application", sub: "multi-step form", x: 86, y: 22 },
        { id: "offer", label: "Offer", sub: "terms · schedule", x: 86, y: 78 },
        { id: "repay", label: "Repayment", sub: "payment flow", x: 50, y: 78 },
        { id: "back", label: "Host app", sub: "return link", x: 14, y: 78 },
      ],
      steps: [
        { from: "entry", to: "elig", title: "Arrive with context", detail: "A deep link carries just enough context to skip screens the user has already completed elsewhere." },
        { from: "elig", to: "apply", title: "Apply step by step", detail: "Each step validates locally and saves a draft, so a long form survives interruptions." },
        { from: "apply", to: "offer", title: "Present the offer", detail: "Terms and the repayment schedule come from the server and are rendered exactly, never recalculated on device." },
        { from: "offer", to: "repay", title: "Repay", detail: "Repayment reuses a shared payment module rather than duplicating checkout logic." },
        { from: "repay", to: "back", title: "Return home", detail: "On success the app links back to the host product with a clear confirmation." },
      ],
    },
  },
  banking: {
    title: "Reference architecture for a mobile banking app",
    spec: {
      nodes: [
        { id: "auth", label: "Sign-in", sub: "biometrics · PIN", x: 14, y: 22 },
        { id: "vault", label: "Keychain", sub: "Secure Enclave", x: 50, y: 22 },
        { id: "net", label: "Secure client", sub: "pinned TLS", x: 86, y: 22 },
        { id: "core", label: "Bank API", sub: "middleware", x: 86, y: 78 },
        { id: "otp", label: "Step-up", sub: "OTP / 2FA", x: 50, y: 78 },
        { id: "ui", label: "Transfers", sub: "receipts", x: 14, y: 78 },
      ],
      steps: [
        { from: "auth", to: "vault", title: "Unlock locally", detail: "Biometrics unlock a key held in the Secure Enclave; secrets never leave the device in plain form." },
        { from: "vault", to: "net", title: "Establish a session", detail: "A signed challenge yields a short-lived session used by a single, pinned networking client." },
        { from: "net", to: "core", title: "Call the bank", detail: "Requests go through the bank's middleware; responses are validated before they reach a view." },
        { from: "core", to: "otp", title: "Step up for risk", detail: "Sensitive actions such as new beneficiaries or large transfers require a second factor." },
        { from: "otp", to: "ui", title: "Confirm clearly", detail: "The user sees an unambiguous receipt; retries are idempotent so nothing is sent twice." },
      ],
    },
  },
  payments: {
    title: "Reference architecture for a payments app",
    spec: {
      nodes: [
        { id: "scan", label: "QR scanner", sub: "AVFoundation", x: 14, y: 22 },
        { id: "parse", label: "Payload", sub: "parse · validate", x: 50, y: 22 },
        { id: "confirm", label: "Confirm", sub: "amount · payee", x: 86, y: 22 },
        { id: "auth", label: "Authorise", sub: "PIN / biometrics", x: 86, y: 78 },
        { id: "api", label: "Payments API", sub: "idempotent", x: 50, y: 78 },
        { id: "receipt", label: "Receipt", sub: "history", x: 14, y: 78 },
      ],
      steps: [
        { from: "scan", to: "parse", title: "Scan", detail: "The camera feed is decoded on device; nothing is sent until the payload is understood." },
        { from: "parse", to: "confirm", title: "Validate", detail: "The payload is checked against the expected format before the payee and amount are shown." },
        { from: "confirm", to: "auth", title: "Authorise", detail: "The user approves with PIN or biometrics; the approval is bound to this exact payment." },
        { from: "auth", to: "api", title: "Submit once", detail: "An idempotency key makes retries on flaky networks safe." },
        { from: "api", to: "receipt", title: "Record", detail: "The server's result, not the client's optimism, decides what the receipt says." },
      ],
    },
  },
};
