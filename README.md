# Financial API Test Automation

API test automation suite built with **Playwright** and **TypeScript**, simulating financial services endpoints for a personal finance management application.

## Tech Stack

| Technology | Purpose |
|---|---|
| [Playwright](https://playwright.dev/) | API test framework |
| TypeScript | Type-safe test development |
| GitHub Actions | CI/CD pipeline |
| JSONPlaceholder | Public API for CRUD tests |
| httpbin.org | Auth simulation & network resilience |

## Project Structure

```
financial-api-test/
├── src/
│   ├── fixtures/
│   │   └── base.fixture.ts        # Custom Playwright fixtures
│   └── helpers/
│       ├── auth.helper.ts          # Authentication helper (token management)
│       └── request.helper.ts       # HTTP request wrapper (GET, POST, PUT, PATCH, DELETE)
├── tests/
│   ├── home/
│   │   └── home.spec.ts           # Dashboard API tests (JSONPlaceholder)
│   └── semanada/
│       └── semanada.spec.ts       # Weekly control CRUD tests (ReqRes.in)
├── .github/
│   └── workflows/
│       └── api-tests.yml          # CI pipeline
├── playwright.config.ts            # Multi-project configuration
├── tsconfig.json
└── package.json
```

## Test Coverage

### Home Dashboard (`tests/home/`)
Tests simulating a financial dashboard using JSONPlaceholder:
- **Client Profiles** — List, get by ID, handle 404
- **Financial Entries** — Full CRUD (Create, Read, Update, Patch, Delete)
- **Entry Notes** — Nested resources and query param filtering
- **Pending Tasks** — Filter by status (completed/incomplete)

### Semanada - Weekly Control (`tests/semanada/`)
Tests simulating weekly financial record management:
- **Authentication** — Login success/failure via httpbin basic-auth, token management
- **List Records** — Pagination with _start/_limit, empty results
- **Get Single Record** — By ID, handle 404
- **Create Record** — POST new weekly entry and detailed report
- **Update Record** — Full update (PUT) and partial update (PATCH)
- **Delete Record** — Remove weekly entry and report
- **Filter & Query** — Filter by completion status
- **Network Resilience** — Delayed responses, 500/429 errors, custom headers

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Installation

```bash
git clone https://github.com/your-username/financial-api-test.git
cd financial-api-test
npm install
npx playwright install
```

### Running Tests

```bash
# Run all tests
npm test

# Run only Home dashboard tests
npm run test:home

# Run only Semanada (weekly control) tests
npm run test:semanada

# View HTML report after test run
npm run test:report
```

### Running by Project

```bash
# Run specific project
npx playwright test --project=home-api
npx playwright test --project=semanada-api
```

## Architecture Decisions

### Custom Fixtures
Tests use a custom `base.fixture.ts` that extends Playwright's base test with:
- `authHelper` — manages authentication flow and token storage
- `requestHelper` — typed HTTP wrapper with consistent error handling

### Multi-Project Config
Playwright is configured with separate projects for each API, allowing:
- Independent base URLs per test suite
- Targeted execution (`--project=home-api`)
- Different retry strategies per environment

### Domain Mapping
Public APIs are mapped to financial domain concepts to demonstrate real-world test scenarios:
| API Resource | Financial Domain |
|---|---|
| JSONPlaceholder `/users` | Client profiles |
| JSONPlaceholder `/posts` | Financial entries / weekly reports |
| JSONPlaceholder `/comments` | Entry notes |
| JSONPlaceholder `/todos` | Weekly financial tasks |
| httpbin `/basic-auth` | User authentication |
| httpbin `/delay` | Network resilience testing |
| httpbin `/status` | Error handling simulation |

## CI/CD

Tests run automatically via GitHub Actions:
- On every push to `main` and `develop`
- On pull requests to `main`
- Daily at 08:00 UTC (scheduled health check)
- Manual trigger via `workflow_dispatch`

HTML reports are uploaded as artifacts and retained for 30 days.

## License

MIT
