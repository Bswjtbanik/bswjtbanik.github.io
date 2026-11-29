/**
 * Original illustrative Swift written for this site. Not taken from any employer or client codebase.
 */

export const heroSnippet = `struct Release: Sendable {
    let version: String
    let platforms: Set<Platform>
}

@MainActor
final class ShipIt {
    func release(_ feature: Feature) async throws -> Release {
        try await feature.verify(.unitTests, .uiTests)
        let build = try await pipeline.archive(feature)
        return try await build.submit(to: .appStore)
    }
}`;

export const tokenRefreshSnippet = `actor TokenStore {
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
}`;

export const coordinatorSnippet = `@MainActor
protocol Coordinator: AnyObject {
    var navigation: UINavigationController { get }
    func start()
}

final class BookingCoordinator: Coordinator {
    let navigation: UINavigationController

    func start() {
        let viewModel = SearchViewModel(service: FlightService())
        viewModel.onSelect = { [weak self] flight in
            self?.showDetails(for: flight)
        }
        navigation.setViewControllers([SearchViewController(viewModel)], animated: false)
    }
}`;
