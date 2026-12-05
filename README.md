# budget-duo

Calculate how much you and your partner should contribute towards shared expenses.

## Development with the Firebase emulators

Use Node 16.20.2, npm 8.19.4, and Java (verified with OpenJDK 21).
From the repository root, run:

```sh
npm ci --legacy-peer-deps --no-audit --no-fund
npm run setup:emulator
npm run start:emulator
```

Open `http://localhost:3000/`. The browser connects to Authentication on
`http://localhost:9099` and Realtime Database on `http://localhost:9000`
automatically. Local development requires no Firebase environment variables,
live Firebase account, or preview ports.

Sign in with a synthetic email and password, or choose **Create an account**
to save a guest budget to a new emulator account.
Accounts and budgets persist across page reloads while the emulators are
running. They reset when the emulators stop. Use synthetic data only.

Setup needs `registry.npmjs.org` for packages and `storage.googleapis.com` for
the emulator download. If the default npm cache is read-only, use a writable
directory with `npm_config_cache`.

### Hosted development

Run the app and both emulators with one browser-facing port:

```sh
npm run start:emulator:preview
```

The development server forwards the Firebase Auth and Realtime Database
requests used by the app to ports 9099 and 9000 on loopback. The browser uses
the app's origin for both services, so the generated app URL works without
emulator URL variables.

For Codex Cloud, keep the authenticated HTTP preview on port 3000 and remove
the emulator preview entries for ports 9099 and 9000. Set the start command to
`HOST=0.0.0.0 PORT=3000 BROWSER=none npm run start:emulator:preview`, then save
and publish the configuration for future tasks.

### Direct emulator connections

The default emulator URLs use the app's hostname and scheme with ports 9099
and 9000. If the browser reaches either service at a different origin, set its
URL in `.env.development.local` or the hosting environment before starting the
app. An HTTPS app needs HTTPS emulator URLs.

| Optional variable | Service |
| --- | --- |
| `REACT_APP_FIREBASE_AUTH_EMULATOR_URL` | Authentication |
| `REACT_APP_FIREBASE_DATABASE_EMULATOR_URL` | Realtime Database |

The app adds the database namespace automatically.

## Development with a live Firebase project

Run `npm start` after installing the app dependencies. Supply your development
Firebase web app values in environment settings or `.env.local`:

```
REACT_APP_API_KEY=XXXXxxxx
REACT_APP_AUTH_DOMAIN=xxxxXXXX.firebaseapp.com
REACT_APP_DATABASE_URL=https://xxxXXXX.firebaseio.com
REACT_APP_PROJECT_ID=xxxxXXXX
REACT_APP_STORAGE_BUCKET=xxxxXXXX.appspot.com
REACT_APP_MESSAGING_SENDER_ID=xxxxXXXX
REACT_APP_APP_ID=xxxxXXXX
```

`REACT_APP_MEASUREMENT_ID` is optional. Production builds use the live Firebase
configuration.

## Tests and build

```sh
npm test -- --watchAll=false --runInBand
npm run build
```

The production build is written to `build/`.
