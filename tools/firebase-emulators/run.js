const { spawnSync } = require('child_process');

const args = process.argv.slice(2);
const preview = args[0] === '--preview';
if (preview) {
  args.shift();
}

const cli = require.resolve('firebase-tools/lib/bin/firebase.js');
const env =
  args[0] === 'emulators:exec'
    ? {
        ...process.env,
        VITE_USE_FIREBASE_EMULATORS: 'true',
        VITE_FIREBASE_EMULATOR_PROXY: String(preview)
      }
    : process.env;

const result = spawnSync(process.execPath, [cli, ...args], {
  env,
  stdio: 'inherit'
});

if (result.error) {
  throw result.error;
}
process.exitCode = result.status === null ? 1 : result.status;
