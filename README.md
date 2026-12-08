# BudgetDuo

BudgetDuo helps you and your partner figure out how much each of you should
contribute toward shared household expenses.

## Getting started

### 1. Clone the repo and install dependencies

```sh
git clone https://github.com/hursey013/budget-duo.git
cd budget-duo
npm ci
```

### 2. Set up your Firebase project

1. In the [Firebase console](https://console.firebase.google.com/), create a project and register a Web app.
2. In **Authentication → Sign-in method**, enable **Email/Password**. To use
   Google sign-in, also enable **Google** and add `localhost` under
   **Authentication → Settings → Authorized domains**.
3. Create a **Realtime Database** in locked mode. In its **Rules** tab,
   paste and publish the contents of [database.rules.json](database.rules.json).

Create `.env.development.local` next to `package.json`. Replace each
placeholder below using your Web app's config under **Project settings →
General → Your apps**. Copy the full database URL from **Realtime Database**.
If your Web app config omits `storageBucket`, leave that value blank.

```dotenv
VITE_FIREBASE_API_KEY=<apiKey>
VITE_FIREBASE_AUTH_DOMAIN=<authDomain>
VITE_FIREBASE_DATABASE_URL=<databaseURL>
VITE_FIREBASE_PROJECT_ID=<projectId>
VITE_FIREBASE_STORAGE_BUCKET=<storageBucket>
VITE_FIREBASE_MESSAGING_SENDER_ID=<messagingSenderId>
VITE_FIREBASE_APP_ID=<appId>
```

The browser receives these web settings. Keep service-account keys, OAuth
secrets, and test passwords out of `VITE_*` variables and Git.

### 3. Run the app

```sh
npm start
```

Open [localhost:3000](http://localhost:3000). To check that Firebase is
working, create a test account and save a sample budget.

## Tests

Run `npm test` for the unit tests.

## License

[MIT](LICENSE)
