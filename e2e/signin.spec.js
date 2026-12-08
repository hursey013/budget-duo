import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context, baseURL }) => {
  const appOrigin = new URL(baseURL).origin;
  await context.route('**/*', route => {
    return new URL(route.request().url()).origin === appOrigin ? route.continue() : route.abort();
  });
  await context.routeWebSocket(url => url.host !== new URL(baseURL).host, socket => socket.close());
});

test('chooser offers Google and email and restores keyboard focus at desktop and mobile widths', async ({ page }) => {
  const names = ['Sign in with Google', 'Sign in with email'];
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/signin');
    const methods = page.getByRole('region', { name: 'Sign-in methods' });
    const buttons = methods.getByRole('button');
    await expect(buttons).toHaveText(names);
    await expect(page.getByLabel('Email', { exact: true })).toHaveCount(0);
    const widths = await buttons.evaluateAll(elements => elements.map(button => button.getBoundingClientRect().width));
    expect(widths).toEqual([220, 220]);

    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'BudgetDuo home' })).toBeFocused();
    for (const name of names) {
      await page.keyboard.press('Tab');
      await expect(buttons.getByText(name)).toBeFocused();
    }
    await page.keyboard.press('Enter');
    await expect(page.getByLabel('Email', { exact: true })).toBeFocused();
    await expect(methods).toHaveCount(0);
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Password', { exact: true })).toBeFocused();
    for (const name of ['Sign in', 'Create an account', 'Forgot password?', 'Back to sign-in options']) {
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name, exact: true })).toBeFocused();
    }
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Sign in with email' })).toBeFocused();
    await expect(page.getByLabel('Email', { exact: true })).toHaveCount(0);
  }
});

test('shows a generic email sign-in error and lets the user choose another method', async ({ context, page }) => {
  const email = 'budget@example.test';
  const password = randomUUID();
  let attemptedEmail;
  await context.route(
    url => url.hostname === 'identitytoolkit.googleapis.com' && url.pathname === '/v1/accounts:signInWithPassword',
    async route => {
      attemptedEmail = route.request().postDataJSON().email;
      await route.fulfill({
        status: 400,
        json: { error: { code: 400, message: 'INVALID_LOGIN_CREDENTIALS' } }
      });
    }
  );

  await page.goto('/signin');
  await page.getByRole('button', { name: 'Sign in with email' }).click();
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  await expect(page.getByRole('alert')).toHaveText('Check your email and password, then try again.');
  expect(attemptedEmail).toBe(email);
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Back to sign-in options' }).click();
  await expect(page.getByRole('button', { name: 'Sign in with email' })).toBeFocused();
});

test('keeps both methods available when the Google sign-in helper cannot load', async ({ page }) => {
  await page.goto('/signin');
  const googleSignIn = page.getByRole('button', { name: 'Sign in with Google' });
  await googleSignIn.click();
  await expect(page.getByRole('alert')).toContainText('Google sign-in didn’t finish');
  await expect(googleSignIn).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Sign in with email' })).toBeEnabled();
});

test('shows budget and sign-in guidance for a guest editing on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const hint = page.getByText('Try this sample budget or enter your own numbers.');
  await expect(hint).toBeVisible();
  await page.getByText('50/50 split', { exact: true }).click();
  await expect(hint).toBeVisible();
  await page.getByText('Based on income', { exact: true }).click();
  await expect(page.getByText('Monthly share', { exact: true })).toBeVisible();
  await expect(page.getByText(/every two weeks/)).toBeVisible();
  await expect(page.getByText(/twice a month/)).toBeVisible();

  const incomeHint = page.getByText(/Add at least one income amount/);
  await expect(incomeHint).toHaveCount(0);
  await page.getByRole('textbox', { name: 'Yearly income for You' }).fill('0');
  await page.getByRole('textbox', { name: 'Yearly income for Partner' }).fill('0');
  await expect(hint).toHaveCount(0);
  await expect(incomeHint).toBeVisible();

  await page.getByText('50/50 split', { exact: true }).click();
  await expect(incomeHint).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await page.getByRole('link', { name: 'Sign in', exact: true }).click();
  const guestNote = page.getByText(/If you create a new account, you can bring this budget with you/);
  await expect(guestNote).toBeVisible();
  await page.getByRole('button', { name: 'Sign in with email' }).click();
  await expect(guestNote).toBeVisible();
  await expect(page.getByLabel('Email', { exact: true })).toBeFocused();
});
