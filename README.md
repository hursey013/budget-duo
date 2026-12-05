# BudgetDuo

Calculate how much you and your partner should contribute toward shared household expenses.

## Local development

Use Node 24.22.3 from `.nvmrc`, npm 11.19.1 and Java 21 for the Firebase
emulators. From the repository root:

```sh
nvm use
npm install --global npm@11.19.1
npm ci
npm run setup:emulator
npm run start:emulator
```

Open [BudgetDuo](http://localhost:3000/signin). The isolated Firebase CLI uses
the `demo-budget-duo` project. Use synthetic accounts and budgets. They persist
across page reloads and reset when the emulators stop. Local development needs
no live Firebase credentials. Installing dependencies and fetching the
Realtime Database emulator require access to `registry.npmjs.org` and
`storage.googleapis.com`.

### Hosted emulator preview

Expose port 3000 through the authenticated HTTP preview. Pass that preview's
hostname to Vite so it accepts requests forwarded with the public Host header:

```sh
__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS=your-preview-hostname npm run start:emulator:preview
```

Use the hostname without a scheme or path, and open `/signin` on the preview.
Auth and Realtime Database browser requests stay on the app's origin. The
development server forwards only the Auth routes and database long polls used
by BudgetDuo to loopback. Firebase CLI admin endpoints stay on loopback.

For a direct emulator connection on a different host, use
`VITE_FIREBASE_AUTH_EMULATOR_URL` and `VITE_FIREBASE_DATABASE_EMULATOR_URL`.
The defaults use the app's hostname and ports 9099 and 9000 respectively.
An HTTPS app needs HTTPS emulator origins. The app supplies the database
namespace.

## Development and production builds with a Firebase project

Set the web app credentials for your intended Firebase project in `.env.local`
or in CI environment variables:

```dotenv
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_DATABASE_URL=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Vite exposes these Firebase **web configuration** values to the browser.
Keep service account credentials and OAuth provider secrets in Firebase or
your secret store. `VITE_FIREBASE_MEASUREMENT_ID` is optional. If an existing
build setup supplies `REACT_APP_*` Firebase variables, rename them to the
`VITE_FIREBASE_*` equivalents above.

`npm start` serves the development app. `npm run build` writes the production
build to `build/`. `npm run preview` serves that build on port 4173 for a local
smoke test. Production builds select the configured Firebase project and
ignore emulator mode. For staging, use the Firebase web app configuration for
`budget-duo-dev-c3bf0`, enable Email/Password, Google and Twitter in Firebase
Authentication, and add the intended preview hostname to Authorized Domains.

Google and Twitter use Firebase popups by default. Set
`VITE_FIREBASE_OAUTH_REDIRECT=true` only if Firebase Auth's redirect helper is
configured for the app's origin in browsers that block third-party storage.
[Firebase redirect guidance](https://firebase.google.com/docs/auth/web/redirect-best-practices)

Email sign-in uses the modular password API directly. Account creation and
password reset have separate, explicit actions. Budgets remain under
`users/<firebase-uid>`. A newly created account can carry over the guest
budget through a transaction that preserves any budget already stored for that
UID. If your OAuth provider reports an account conflict, choose the original
sign-in method to reach the existing account.

## Checks

```sh
npm test
npm run build
npm audit --audit-level=high
npm audit --prefix tools/firebase-emulators --audit-level=high
npx playwright install --with-deps chromium firefox
npm run test:e2e
```

Stop a running emulator preview before starting the browser suite. The suite
starts its own emulators and app, enables Email Enumeration Protection in the
Auth emulator, and checks Auth and Database traffic in Chromium and Firefox.
See [sign-in verification and dependency audits](docs/signin/README.md).
