# Booking API — Playwright API Tests

<!-- Badges: update OWNER and REPO below where indicated to make workflow/status badges live -->

[![npm version](https://img.shields.io/npm/v/playwright-automation-api.svg)](https://www.npmjs.com/package/playwright-automation-api)
[![license](https://img.shields.io/badge/license-ISC-blue.svg)](LICENSE)
[![Playwright Tests (GitHub Actions)](https://github.com/OWNER/REPO/actions/workflows/playwright.yml/badge.svg)](https://github.com/OWNER/REPO/actions/workflows/playwright.yml)
[![codecov](https://codecov.io/gh/OWNER/REPO/branch/main/graph/badge.svg)](https://codecov.io/gh/OWNER/REPO)

This repository contains Playwright-based API tests for the Booking API. The primary spec file for these tests is `tests/booking-requests.spec.ts` and the test runner is configured in `playwright.config.ts`.

## What this spec covers

- API endpoints for booking flows (create, read, update, delete) and related validations.
- End-to-end API request/response verification using Playwright Test (HTTP/REST style tests).

Note: I inferred the scope above from the spec filename. If your tests target different endpoints or behaviors, update the "What this spec covers" section accordingly.

## Prerequisites

- Node.js (LTS recommended; Node 16+ should work).
- npm (comes with Node) or an alternative package manager.
- Playwright is used as the test runner (installed via npm devDependencies).

## Install

Open PowerShell (you're on Windows), then run:

```powershell
# install dependencies
npm ci

# (optional) install browsers and other Playwright dependencies if you need the browser UI/reporting features
npx playwright install
```

For purely API tests Playwright's browser binaries are usually not required, but the `show-report` feature may need them.

## Running tests

Run the full test suite:

```powershell
npx playwright test
```

Run the single booking spec file:

```powershell
npx playwright test tests/booking-requests.spec.ts
```

Run tests that match a title/regex (grep):

```powershell
npx playwright test -g "booking"    # runs tests whose titles match 'booking'
```

Run tests with debug mode/open inspector:

```powershell
npx playwright test --debug
```

Show the HTML report after a run:

```powershell
npx playwright show-report
```

## Environment variables / configuration

If your spec requires a specific API base URL, token, or credentials, set environment variables before running tests. Example (PowerShell):

```powershell
$env:BASE_URL = "https://api.example.com"
$env:API_TOKEN = "eyJhbGci..."
npx playwright test
```

Alternatively, you can configure `baseURL` and other settings in `playwright.config.ts` (recommended for stable CI runs) or use a `.env` + a small loader in your tests.

## Test structure and tips

- Tests live in the `tests/` directory. The primary file for this task is `tests/booking-requests.spec.ts`.
- Keep tests independent: create and clean up resources inside each test or use fixtures to isolate state.
- Use Playwright fixtures (in `test.use` / `fixtures`) for shared setup like authentication tokens or request clients.
- Use meaningful test titles — they make `-g` (grep) filtering and reporting easier.

## Common commands (PowerShell)

```powershell
# Install deps
npm ci

# Run tests
npx playwright test

# Run single file
npx playwright test tests/booking-requests.spec.ts

# Show HTML report
npx playwright show-report
```

## CI (GitHub Actions) — minimal example

Add a workflow to run Playwright tests on push/pull-requests. Save as `.github/workflows/playwright.yml`.

```yaml
name: Playwright Tests

on: [push, pull_request]

jobs:
	test:
		runs-on: ubuntu-latest
		steps:
			- uses: actions/checkout@v4
			- name: Setup Node
				uses: actions/setup-node@v4
				with:
					node-version: '18'
			- name: Install dependencies
				run: npm ci
			- name: Install Playwright browsers
				run: npx playwright install --with-deps
			- name: Run tests
				run: npx playwright test --reporter=list
			- name: Upload Playwright Report
				if: always()
				uses: actions/upload-artifact@v4
				with:
					name: playwright-report
					path: playwright-report
```

Adjust node-version and the install step to match your project's requirements.

## Troubleshooting

- If tests fail due to timeouts, review `playwright.config.ts`'s timeout settings and increase where necessary.
- If an endpoint requires authentication, ensure tokens/credentials are set via environment variables or fixtures.
- For flaky network tests, add retries locally with `npx playwright test --retries=1` or configure retries in `playwright.config.ts`.

## Where to look next

- `tests/booking-requests.spec.ts` — the spec file driving these tests.
- `playwright.config.ts` — runner configuration, timeout, reporter, and global fixtures.
- `package.json` — scripts and dependencies (use `npm run` for scripts if available).



