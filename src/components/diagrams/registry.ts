import type { FlowSpec } from "./flow-diagram";

/**
 * Engineering topics visualised on the homepage and in the Lab. Every diagram, caption and
 * code sample here is an original, generic example — not an employer or client implementation.
 */
export type DiagramKind = "flow" | "token-refresh" | "test-pyramid";
export type Topic = {
  id: string;
  file: string;
  group: "Architecture" | "Concurrency" | "Networking" | "Quality";
  title: string;
  summary: string;
  kind: DiagramKind;
  spec?: FlowSpec;
  code: string;
  language: "swift" | "yaml";
};

export const topics: Topic[] = [
  {
    id: "app-architecture",
    file: "AppArchitecture.swift",
    group: "Architecture",
    title: "iOS app architecture",
    summary: "A composition root wires features to domain use cases and data repositories, with navigation owned by coordinators.",
    kind: "flow",
    spec: {
      nodes: [
        { id: "app", label: "App", sub: "composition root", x: 14, y: 22 },
        { id: "coord", label: "Coordinator", sub: "navigation", x: 50, y: 22 },
        { id: "feature", label: "Feature", sub: "View + ViewModel", x: 86, y: 22 },
        { id: "usecase", label: "Use case", sub: "domain rules", x: 86, y: 76 },
        { id: "repo", label: "Repository", sub: "single source", x: 50, y: 76 },
        { id: "io", label: "API · Cache", sub: "URLSession · disk", x: 14, y: 76 },
      ],
      steps: [
        { from: "app", to: "coord", title: "Compose", detail: "At launch the composition root builds real dependencies once and hands them to the root coordinator." },
        { from: "coord", to: "feature", title: "Start a feature", detail: "The coordinator creates the feature's view model with exactly the dependencies it needs — nothing global." },
        { from: "feature", to: "usecase", title: "Ask the domain", detail: "The view model calls a use case. Business rules live here, in plain Swift that is trivial to unit test." },
        { from: "usecase", to: "repo", title: "Fetch data", detail: "The use case depends on a repository protocol, not on networking or storage details." },
        { from: "repo", to: "io", title: "Network or cache", detail: "The repository decides between cache and network and maps transport models into domain models." },
      ],
    },
    language: "swift",
    code: `@main
struct TravelApp: App {
    private let container = AppContainer.live()

    var body: some Scene {
        WindowGroup { RootView(coordinator: container.makeRootCoordinator()) }
    }
}

/// The only place that knows about concrete types.
struct AppContainer {
    let api: APIClient
    let cache: Cache

    static func live() -> AppContainer {
        AppContainer(api: .init(session: .shared), cache: DiskCache())
    }

    func makeSearchUseCase() -> SearchFlights {
        SearchFlights(repository: FlightRepository(api: api, cache: cache))
    }
}`,
  },
  {
    id: "mvvm-coordinator",
    file: "MVVMCoordinator.swift",
    group: "Architecture",
    title: "MVVM + Coordinator",
    summary: "Views stay dumb, view models own state, coordinators own navigation.",
    kind: "flow",
    spec: {
      nodes: [
        { id: "view", label: "View", sub: "UIKit / SwiftUI", x: 15, y: 26 },
        { id: "vm", label: "ViewModel", sub: "@MainActor state", x: 50, y: 26 },
        { id: "service", label: "Service", sub: "async", x: 85, y: 26 },
        { id: "coordinator", label: "Coordinator", sub: "navigation", x: 50, y: 78 },
      ],
      steps: [
        { from: "view", to: "vm", title: "Intent", detail: "The user taps Search. The view forwards a plain intent — no business logic in the view." },
        { from: "vm", to: "service", title: "Async request", detail: "The view model awaits the service inside a Task it owns, so leaving the screen cancels it." },
        { from: "service", to: "vm", title: "Domain model", detail: "The service returns value types, or throws a typed error the view model can present." },
        { from: "vm", to: "view", title: "State", detail: "The view model publishes a new immutable state; the view renders it. Easy to snapshot-test." },
        { from: "vm", to: "coordinator", title: "Navigation event", detail: "Selecting a result emits an event. The coordinator — not the view — decides what comes next." },
      ],
    },
    language: "swift",
    code: `@MainActor
protocol Coordinator: AnyObject {
    var navigation: UINavigationController { get }
    func start()
}

final class BookingCoordinator: Coordinator {
    let navigation: UINavigationController
    private let container: AppContainer

    func start() {
        let viewModel = SearchViewModel(search: container.makeSearchUseCase())
        viewModel.onSelect = { [weak self] flight in
            self?.showDetails(for: flight)
        }
        navigation.setViewControllers([SearchViewController(viewModel)], animated: false)
    }

    private func showDetails(for flight: Flight) {
        navigation.pushViewController(DetailsViewController(flight), animated: true)
    }
}`,
  },
  {
    id: "swift-concurrency",
    file: "StructuredConcurrency.swift",
    group: "Concurrency",
    title: "Swift Concurrency",
    summary: "Child tasks run in parallel, cancel together and report back to the main actor.",
    kind: "flow",
    spec: {
      nodes: [
        { id: "view", label: "Screen", sub: "@MainActor", x: 15, y: 50 },
        { id: "task", label: "Parent Task", sub: ".task { }", x: 42, y: 50 },
        { id: "flights", label: "async let flights", sub: "child task", x: 78, y: 20 },
        { id: "hotels", label: "async let hotels", sub: "child task", x: 78, y: 80 },
      ],
      steps: [
        { from: "view", to: "task", title: "Tied to the view", detail: "SwiftUI's .task starts the work when the screen appears and cancels it when the screen goes away." },
        { from: "task", to: "flights", title: "Fan out", detail: "async let starts flights and hotels concurrently as child tasks of the parent — no manual dispatch groups." },
        { from: "task", to: "hotels", title: "Run in parallel", detail: "Both requests are in flight at once. Total time is the slower of the two, not the sum." },
        { from: "hotels", to: "task", title: "Cancellation propagates", detail: "If one child throws, the parent's await throws and the sibling is cancelled automatically." },
        { from: "task", to: "view", title: "Back on the main actor", detail: "Results are combined and assigned to @MainActor state — the compiler enforces it." },
      ],
    },
    language: "swift",
    code: `@MainActor
final class TripViewModel: ObservableObject {
    @Published private(set) var state: State = .loading

    func load(for trip: Trip) async {
        do {
            async let flights = api.flights(for: trip)
            async let hotels = api.hotels(near: trip.destination)
            state = .loaded(try await Itinerary(flights: flights, hotels: hotels))
        } catch is CancellationError {
            // The screen went away — nothing to show.
        } catch {
            state = .failed(error)
        }
    }
}

struct TripView: View {
    @StateObject var model: TripViewModel
    let trip: Trip

    var body: some View {
        content.task(id: trip.id) { await model.load(for: trip) }
    }
}`,
  },
  {
    id: "token-refresh",
    file: "TokenRefresh.swift",
    group: "Concurrency",
    title: "Authentication & token refresh",
    summary: "An actor coalesces concurrent refreshes so many callers share exactly one.",
    kind: "token-refresh",
    language: "swift",
    code: `actor TokenStore {
    private var token: Token
    private var refreshTask: Task<Token, Error>?

    func validToken() async throws -> Token {
        if let task = refreshTask { return try await task.value }
        guard token.isExpired else { return token }

        let task = Task { try await api.refresh(token) }
        refreshTask = task
        defer { refreshTask = nil }

        token = try await task.value
        return token
    }
}`,
  },
  {
    id: "networking",
    file: "RequestLifecycle.swift",
    group: "Networking",
    title: "Networking lifecycle",
    summary: "Every request flows through the same small, testable pipeline.",
    kind: "flow",
    spec: {
      nodes: [
        { id: "endpoint", label: "Endpoint", sub: "typed request", x: 15, y: 22 },
        { id: "auth", label: "Auth", sub: "attach token", x: 50, y: 22 },
        { id: "session", label: "URLSession", sub: "transport", x: 85, y: 22 },
        { id: "validate", label: "Validate", sub: "status · 401", x: 85, y: 78 },
        { id: "decode", label: "Decode", sub: "Decodable", x: 50, y: 78 },
        { id: "result", label: "Domain", sub: "model · error", x: 15, y: 78 },
      ],
      steps: [
        { from: "endpoint", to: "auth", title: "Describe the call", detail: "An Endpoint value carries path, method, body and the response type — no stringly-typed URLs at call sites." },
        { from: "auth", to: "session", title: "Authorise", detail: "The client asks the TokenStore for a valid token and attaches it. Refresh is coalesced elsewhere." },
        { from: "session", to: "validate", title: "Send", detail: "URLSession's async API performs the request; cancellation flows through from the caller's task." },
        { from: "validate", to: "decode", title: "Validate", detail: "Non-2xx responses become typed errors. A 401 triggers one refresh-and-retry, never a loop." },
        { from: "decode", to: "result", title: "Map", detail: "Transport models decode, then map to domain models so API changes stay at the edge." },
      ],
    },
    language: "swift",
    code: `struct Endpoint<Response: Decodable> {
    var path: String
    var method: HTTPMethod = .get
    var body: Data? = nil
}

struct APIClient {
    let session: URLSession
    let tokens: TokenStore

    func send<R>(_ endpoint: Endpoint<R>, retrying: Bool = true) async throws -> R {
        var request = try endpoint.urlRequest(baseURL: .api)
        request.setValue("Bearer \\(try await tokens.validToken())", forHTTPHeaderField: "Authorization")

        let (data, response) = try await session.data(for: request)
        switch (response as? HTTPURLResponse)?.statusCode ?? 0 {
        case 200..<300: return try JSONDecoder.api.decode(R.self, from: data)
        case 401 where retrying:
            await tokens.invalidate()
            return try await send(endpoint, retrying: false)
        case let code: throw APIError.status(code)
        }
    }
}`,
  },
  {
    id: "modular-architecture",
    file: "Package.swift",
    group: "Architecture",
    title: "Modular architecture",
    summary: "Features depend on core modules, never on each other — so teams and builds scale.",
    kind: "flow",
    spec: {
      nodes: [
        { id: "app", label: "App target", sub: "composition", x: 50, y: 14 },
        { id: "search", label: "Search", sub: "feature", x: 18, y: 48 },
        { id: "booking", label: "Booking", sub: "feature", x: 50, y: 48 },
        { id: "payments", label: "Payments", sub: "feature", x: 82, y: 48 },
        { id: "networking", label: "Networking", sub: "core", x: 30, y: 84 },
        { id: "design", label: "DesignSystem", sub: "core", x: 70, y: 84 },
      ],
      edges: [
        ["app", "search"],
        ["app", "payments"],
        ["search", "networking"],
        ["search", "design"],
        ["payments", "design"],
      ],
      steps: [
        { from: "app", to: "booking", title: "App composes features", detail: "The app target is thin: it links feature modules and wires them together through protocols." },
        { from: "booking", to: "networking", title: "Features depend down", detail: "A feature may depend on core modules such as Networking and DesignSystem…" },
        { from: "booking", to: "design", title: "Shared UI, one source", detail: "…so every feature uses the same components and tokens, and visual changes land in one place." },
        { from: "payments", to: "networking", title: "Never sideways", detail: "Features never import each other. Cross-feature navigation goes through the app's coordinators." },
        { from: "search", to: "app", title: "Faster builds and previews", detail: "Each module builds and runs its tests and previews alone — changes to Payments don't rebuild Search." },
      ],
    },
    language: "swift",
    code: `// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Modules",
    platforms: [.iOS(.v17)],
    products: [
        .library(name: "SearchFeature", targets: ["SearchFeature"]),
        .library(name: "PaymentsFeature", targets: ["PaymentsFeature"]),
    ],
    targets: [
        .target(name: "Networking"),
        .target(name: "DesignSystem"),
        .target(name: "SearchFeature", dependencies: ["Networking", "DesignSystem"]),
        .target(name: "PaymentsFeature", dependencies: ["Networking", "DesignSystem"]),
        .testTarget(name: "SearchFeatureTests", dependencies: ["SearchFeature"]),
    ]
)`,
  },
  {
    id: "testing-strategy",
    file: "TestingStrategy.swift",
    group: "Quality",
    title: "Testing strategy",
    summary: "Many fast unit tests, focused snapshots, and UI tests only for the journeys that matter.",
    kind: "test-pyramid",
    language: "swift",
    code: `import Testing

@Suite("Search view model")
@MainActor
struct SearchViewModelTests {
    @Test func showsResultsSortedByDeparture() async throws {
        let model = SearchViewModel(search: .stub(returning: [.late, .early]))

        await model.search(.dhakaToSingapore)

        #expect(model.state.results.map(\\.departure) == [.early, .late].map(\\.departure))
    }

    @Test func surfacesOfflineErrorWithoutClearingResults() async {
        let model = SearchViewModel(search: .stub(throwing: URLError(.notConnectedToInternet)))
        model.state = .loaded([.early])

        await model.search(.dhakaToSingapore)

        #expect(model.state.banner == .offline)
        #expect(model.state.results == [.early])
    }
}`,
  },
  {
    id: "ci-cd",
    file: "Pipeline.yml",
    group: "Quality",
    title: "CI/CD pipeline",
    summary: "Every change is linted, tested, signed and shipped the same way — by a machine.",
    kind: "flow",
    spec: {
      nodes: [
        { id: "pr", label: "Pull request", sub: "review", x: 15, y: 22 },
        { id: "checks", label: "Checks", sub: "lint · tests", x: 50, y: 22 },
        { id: "build", label: "Archive", sub: "sign · upload", x: 85, y: 22 },
        { id: "testflight", label: "TestFlight", sub: "internal QA", x: 85, y: 78 },
        { id: "review", label: "App Review", sub: "submission", x: 50, y: 78 },
        { id: "release", label: "Phased release", sub: "7-day rollout", x: 15, y: 78 },
      ],
      steps: [
        { from: "pr", to: "checks", title: "Gate every PR", detail: "SwiftLint, unit and snapshot tests run on each pull request. Red builds don't merge." },
        { from: "checks", to: "build", title: "Archive on merge", detail: "Merging to main archives with the release configuration; signing uses managed certificates, never a laptop." },
        { from: "build", to: "testflight", title: "Ship to testers", detail: "Builds upload to TestFlight automatically with a changelog generated from merged PRs." },
        { from: "testflight", to: "review", title: "Submit", detail: "After QA sign-off the same build — not a rebuild — is submitted for review." },
        { from: "review", to: "release", title: "Roll out gradually", detail: "A phased release limits blast radius; crash-free rate is watched before going to 100%." },
      ],
    },
    language: "yaml",
    code: `name: iOS
on:
  pull_request:
  push:
    branches: [main]

jobs:
  test:
    runs-on: macos-15
    steps:
      - uses: actions/checkout@v4
      - run: swiftlint --strict
      - run: xcodebuild test -scheme App -destination 'platform=iOS Simulator,name=iPhone 16'

  release:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: macos-15
    steps:
      - uses: actions/checkout@v4
      - run: bundle exec fastlane beta   # archive, sign, upload to TestFlight`,
  },
];

export const topicById = (id: string) => topics.find((t) => t.id === id);
