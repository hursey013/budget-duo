# Sign-in verification

The follow-up starts at `ae3260f`, the head of open [PR #21](https://github.com/hursey013/budget-duo/pull/21).

## Screenshots

| State | Desktop (1440 × 900) | Mobile (390 × 844) |
| --- | --- | --- |
| PR #21 entry, with the email form and social buttons together | [Desktop](before-desktop.png) | [Mobile](before-mobile.png) |
| Provider chooser | [Desktop](chooser-desktop.png) | [Mobile](chooser-mobile.png) |
| Email form after choosing email | [Desktop](email-desktop.png) | [Mobile](email-mobile.png) |

The before captures show both pieces of the regression on one screen. The
after captures use the production build with a synthetic Firebase web
configuration for rendering. Cloud egress blocked the live page. The
reference colors, logo and dimensions come from the requested appearance,
the repository's original sign-in implementation and the legacy FirebaseUI
styles.

## Browser and staging checks

| Check | Result |
| --- | --- |
| Provider chooser and keyboard focus | Chromium passed at desktop and mobile widths. Tab follows Google, Twitter and email after the home link. Enter on email focuses the email field. Returning focuses the email choice. |
| Returning email account | Chromium passed with Email Enumeration Protection enabled in the Auth emulator. A wrong password gave a generic error. The valid password returned the original UID without provider discovery or account creation. |
| Budget persistence and isolation | Chromium passed guest carryover, save, reload, sign-out and sign-in, plus a second account whose token was denied access to the first user's budget. |
| Same-origin emulator Auth and Database | Chromium and Firefox passed in CI on the loopback preview. Auth v1 calls and Realtime Database long polls stayed on the app's origin. A separate local Chromium check verified an HTTP 200 from `/securetoken.googleapis.com/v1/token` on the same origin. The authenticated hosted preview could not be reached through Cloud egress. |
| OAuth error recovery | The browser suite passed a controlled OAuth helper failure for both providers. Unit tests cover cancellation, redirect error recovery and account conflicts without budget writes. Cloud denied the SDK's request to `apis.google.com`, so completing the emulator popups needs access to that host. |

[GitHub Actions run with Chromium and Firefox results](https://github.com/hursey013/budget-duo/actions/runs/47575401871)

The production bundle built successfully. The staging smoke-test status for
`budget-duo-dev-c3bf0` is below.

| Provider | Result | What is needed |
| --- | --- | --- |
| Email/password | Blocked before a live Auth request | Staging Firebase web configuration and an existing synthetic staging email account. Confirm Email/Password and Email Enumeration Protection are enabled. |
| Google | Blocked before a staging popup | Staging Firebase web configuration, Google enabled, a test Google identity, and the preview hostname added under Authorized Domains. |
| Twitter | Blocked before a staging popup | Staging Firebase web configuration, a test Twitter identity, and confirmation that the Firebase Twitter provider and its callback URL are configured. |

Cloud denied access to the staging Firebase Hosting endpoint. The runtime
had no staging Firebase web configuration or test accounts. No staging
settings, provider registrations or production deployments were changed.

## Dependencies and advisories

Verified with Node 24.22.3, npm 11.19.1 and Java 21. Both installs use standard
`npm ci` with peer dependency checks. FirebaseUI Core and React 7.1.0 both
publish a Firebase peer range of `^11 || ^12`. The React package requires
React and React DOM 19. Firebase 12.19.0 keeps that peer contract.

| Lockfile | Moderate | High | Critical |
| --- | ---: | ---: | ---: |
| Application | 0 | 0 | 0 |
| Isolated Firebase CLI | 14 package entries | 0 | 0 |

The application overrides pin patched releases for `@grpc/grpc-js` through
Firestore (1.13.7), and for
`zod` through both FirebaseUI packages (4.6.7). These override upstream
exact pins within the same major versions. The Firebase CLI override selects
`tar` 8.1.3, the patched major, in place of the vulnerable `^7.5.21`
range. The CLI's Auth and Database emulator setup and start commands were
verified with that lockfile. All overrides from the previous CLI lockfile
were removed.

The emulator's 14 moderate package entries trace to six advisories. The
upstream ranges below prevent updates to fixed releases through a compatible
lockfile refresh. The CLI is installed in its own tooling directory and the
app build does not import it.

| Advisory | Dependency path | Upstream blocker |
| --- | --- | --- |
| [GHSA-8988-4f7v-96qf](https://github.com/advisories/GHSA-8988-4f7v-96qf) | `firebase-tools → @google-cloud/pubsub → @opentelemetry/core@1.30.1` | Pub/Sub depends on OpenTelemetry Core 1.x. The advisory requires 2.8.0 or later. |
| [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) | `firebase-tools → glob@10.5.0`, also via `archiver → archiver-utils`, `archiver → zip-stream → archiver-utils`, `exegesis` and `gaxios → rimraf` | These consumers constrain `glob` to older majors. The combined fixes require a release after 14.0.5. |
| [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | `firebase-tools → glob@10.5.0 → minimatch@9.0.9`, including the indirect `glob` paths above | `glob@10` requires `minimatch@9`. The combined fixes require a release after 11.0.7. |
| [GHSA-w5hq-g745-h8pq](https://github.com/advisories/GHSA-w5hq-g745-h8pq) | `firebase-tools → gaxios@6.7.1 → uuid@9.0.1`, also via `gcp-metadata → gaxios` | The CLI and its Google Auth libraries still use gaxios 6. Its uuid range excludes the fixed 11.1.1 release. |

npm's proposed forced fix downgrades Firebase CLI to 13.11.2. The audit gate
allows moderate advisories and fails on high or critical findings.
