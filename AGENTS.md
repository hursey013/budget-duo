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

Use short, imperative commit subjects like “Use direct Firebase email and
password sign-in.” Summarize the change and verification in the pull request.
Link related issues when available and include screenshots for visual changes.
Run the relevant tests and build before requesting review.

## Firebase configuration

Use `budget-duo-dev-c3bf0` for local development and Codex Cloud. Reserve
`budget-duo` for production. Keep credentials and test passwords out of Git and
`VITE_*` variables. Check `database.rules.json` when changing database paths.
