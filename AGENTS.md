# Repository Guidelines

## Project structure

BudgetDuo is a React and Redux app built with Vite. The entry point is
`src/index.jsx`. UI components live in `src/components/`, Firebase Auth and
Realtime Database access in `src/components/Firebase/`, and budget state in
`src/actions/` and `src/reducers/`. Global styles live in `src/css/app.css`.
Use `public/` for static files and `src/images/` for imported artwork. Keep
unit tests next to the code they cover and browser tests in `e2e/`.

## Build and development commands

Use Node 24.15.0 or newer within 24.x and npm 11.x. The optional `.nvmrc` selects Node 24.

- `npm ci` installs dependencies from the lockfile.
- `npm start` serves the app on port 3000. Follow the [README](README.md) for Firebase setup.
- `npm run build` writes the optimized app to `build/`.
- `npm test` runs Vitest. `npm run test:e2e` runs Playwright in Chromium and Firefox. Install the browsers first with `npx playwright install chromium firefox`.

## Coding style

Follow the surrounding JavaScript and JSX style. Use two-space indentation,
single quotes for JavaScript strings, and semicolons. Use PascalCase for React
components and camelCase for functions and variables. Keep Redux state changes
in actions and reducers and reuse the Firebase wrapper for budget operations.

## Testing

Name Vitest files `*.test.js` or `*.test.jsx` and Playwright files
`*.spec.js`. Cover changed behavior with focused regression tests. Use React
Testing Library for component interactions. For sign-in changes, cover visible
feedback and keyboard focus where applicable. Stub external requests in
browser tests so pull request checks run independently of Firebase.

## Commits and pull requests

For a new change, fetch the latest `origin/main` and branch from it. Use a
branch in `hursey013/budget-duo` when you need a Firebase PR preview. Leave
the PR open for review unless the user authorizes merging it.

Use short, imperative commit subjects like “Use direct Firebase email and
password sign-in.” Summarize the change and verification in the pull request.
Link related issues when available and include screenshots for visual changes.
Run the relevant tests and build before requesting review.

## Firebase environments

| Use | Firebase project | CLI alias | GitHub Actions environment |
| --- | --- | --- | --- |
| Local development, Codex Cloud, and PR previews | `budget-duo-dev-c3bf0` | `dev` (also the default) | `dev` |
| Production Hosting | `budget-duo` | `prod` | `production` |

The Cloud environment supplies dev `VITE_FIREBASE_*` runtime variables. Verify
`VITE_FIREBASE_PROJECT_ID` before running the app. Use port 3000 for the dev
server. If the private Cloud preview portal denies access, open
`http://localhost:3000/` inside the Cloud desktop.

Vite reads the Firebase web settings at build time. The Hosting workflows read
`VITE_FIREBASE_*` from the matching GitHub environment's **Variables** and set
the project ID explicitly. The storage bucket is optional. GitHub Actions
**Secrets** hold the Firebase CLI-generated deploy credentials
`FIREBASE_SERVICE_ACCOUNT_BUDGET_DUO_DEV_C3BF0` and
`FIREBASE_SERVICE_ACCOUNT_BUDGET_DUO`. Keep service-account keys and test
passwords out of Git and `VITE_*` variables.

## Preview and release workflow

- [PR preview](.github/workflows/firebase-hosting-pull-request.yml) builds
  same-repo PRs against dev and posts the Firebase Hosting preview URL on the
  PR. New pushes to the PR branch update that preview. Share the posted URL
  after the deploy succeeds. Use it to test Google sign-in and budget saves
  against dev. If Google sign-in reports an unauthorized domain, check the
  exact preview hostname in Firebase Auth's authorized domains for dev.
- [PR checks](.github/workflows/ci.yml) run the audit, unit tests, build, and
  Playwright tests in Chromium and Firefox. Check these results separately
  from the preview deployment.
- [Production deploy](.github/workflows/firebase-hosting-merge.yml) builds
  with the `production` environment and deploys the `live` Hosting channel
  on each push to `main`, including PR merges. Treat merging or pushing to
  `main` as a production release. Verify the deployment in GitHub Actions.
  The live app is [budget-duo.web.app](https://budget-duo.web.app/).

Both deploy workflows publish Firebase Hosting. Realtime Database rules are
released separately. Check `database.rules.json` when changing database paths.
