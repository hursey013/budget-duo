import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

const authConfig = 'http://127.0.0.1:9099/emulator/v1/projects/demo-budget-duo/config';
const authPath = '/identitytoolkit.googleapis.com/v1/accounts:';
const password = 'BudgetDuo-emulator-only!';

function expense(page, name) {
  return page.locator('input[name="name"]').filter({ visible: true }).and(
    page.locator(`input[value="${name}"]`)
  );
}

async function openEmail(page) {
  await page.getByRole('button', { name: 'Sign in with email' }).click();
}

async function fillEmail(page, email, secret = password) {
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(secret);
}

function authResponse(page, operation) {
  return page.waitForResponse(response => new URL(response.url()).pathname === `${authPath}${operation}`);
}

test('chooser offers equal-width providers and restores keyboard focus at desktop and mobile widths', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/signin');
    const methods = page.getByRole('region', { name: 'Sign-in methods' });
    const buttons = methods.getByRole('button');
    await expect(buttons).toHaveText(['Sign in with Google', 'Sign in with Twitter', 'Sign in with email']);
    await expect(page.getByLabel('Email', { exact: true })).toHaveCount(0);
    const widths = await buttons.evaluateAll(elements => elements.map(button => button.getBoundingClientRect().width));
    expect(widths).toEqual([220, 220, 220]);

    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'BudgetDuo home' })).toBeFocused();
    for (const name of ['Sign in with Google', 'Sign in with Twitter', 'Sign in with email']) {
      await page.keyboard.press('Tab');
      await expect(buttons.getByText(name)).toBeFocused();
    }
    await page.keyboard.press('Enter');
    await expect(page.getByLabel('Email', { exact: true })).toBeFocused();
    await expect(methods).toHaveCount(0);
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Password', { exact: true })).toBeFocused();
    for (let step = 0; step < 4; step++) await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Back to sign-in options' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Sign in with email' })).toBeFocused();
    await expect(page.getByLabel('Email', { exact: true })).toHaveCount(0);
  }
});

test('carries a guest budget into signup, preserves the UID and saves only to the signed-in account', async ({ page, request, baseURL }) => {
  const config = await request.patch(authConfig, {
    data: { emailPrivacyConfig: { enableImprovedEmailPrivacy: true } }
  });
  expect(config.ok()).toBe(true);
  expect((await config.json()).emailPrivacyConfig.enableImprovedEmailPrivacy).toBe(true);

  const requests = [];
  page.on('request', browserRequest => {
    const url = new URL(browserRequest.url());
    if (url.pathname.startsWith(authPath) || url.pathname === '/.lp' || url.pathname.startsWith('/securetoken.googleapis.com/')) {
      requests.push({ origin: url.origin, path: url.pathname });
    }
  });

  const guestName = 'Guest budget expense';
  const savedName = 'Saved account expense';
  const email = `budget-${randomUUID()}@example.test`;
  await page.goto('/');
  await expense(page, 'Electricity').fill(guestName);
  await page.getByRole('link', { name: 'Sign in', exact: true }).click();
  await openEmail(page);
  await page.getByRole('button', { name: 'Create an account' }).click();
  await fillEmail(page, email);
  const signup = authResponse(page, 'signUp');
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  const { localId: firstUid } = await (await signup).json();
  expect(firstUid).toBeTruthy();
  await expect(expense(page, guestName)).toBeVisible();
  await expense(page, guestName).fill(savedName);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('You have unsaved changes!')).toHaveCount(0);
  await page.reload();
  await expect(expense(page, savedName)).toBeVisible();

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(expense(page, 'Electricity')).toBeVisible();
  await expense(page, 'Electricity').fill('Discarded guest edit');
  await page.getByRole('link', { name: 'Sign in', exact: true }).click();
  await openEmail(page);
  await fillEmail(page, email, 'incorrect-password');
  const denied = authResponse(page, 'signInWithPassword');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  expect((await (await denied).json()).error.message).toBe('INVALID_LOGIN_CREDENTIALS');
  await expect(page.getByRole('alert')).toContainText('Could not sign in');
  await fillEmail(page, email);
  const returning = authResponse(page, 'signInWithPassword');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  expect((await (await returning).json()).localId).toBe(firstUid);
  await expect(expense(page, savedName)).toBeVisible();
  await expect(expense(page, 'Discarded guest edit')).toHaveCount(0);

  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.getByRole('link', { name: 'Sign in', exact: true }).click();
  await openEmail(page);
  await page.getByRole('button', { name: 'Create an account' }).click();
  await fillEmail(page, `budget-${randomUUID()}@example.test`);
  const anotherSignup = authResponse(page, 'signUp');
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  const { localId: secondUid, idToken } = await (await anotherSignup).json();
  expect(secondUid).not.toBe(firstUid);
  await expect(expense(page, 'Electricity')).toBeVisible();
  await expect(expense(page, savedName)).toHaveCount(0);

  const wrongAccount = await request.get(`http://127.0.0.1:9000/users/${firstUid}.json`, {
    params: { ns: 'demo-budget-duo-default-rtdb', auth: idToken }
  });
  expect(wrongAccount.status()).toBe(401);
  expect(requests.map(({ path }) => path)).toEqual(expect.arrayContaining([
    `${authPath}signUp`,
    `${authPath}signInWithPassword`,
    '/.lp'
  ]));
  expect(requests.some(({ path }) => path.endsWith('createAuthUri'))).toBe(false);
  expect([...new Set(requests.map(({ origin }) => origin))]).toEqual([new URL(baseURL).origin]);
});

test('keeps all methods available when the OAuth helper cannot load', async ({ page }) => {
  await page.route('https://apis.google.com/**', route => route.abort());
  await page.goto('/signin');
  for (const name of ['Google', 'Twitter']) {
    await page.getByRole('button', { name: `Sign in with ${name}` }).click();
    await expect(page.getByRole('alert')).toContainText('Could not sign in with that provider');
    await expect(page.getByRole('button', { name: 'Sign in with email' })).toBeEnabled();
  }
});
