import { expect, test } from '@playwright/test';
test('filter in English and Hindi and recover from an empty search', async ({ page }) => {
  await page.goto('/products');
  await page.getByRole('button', { name: 'Coconut', exact: true }).click();
  await expect(page.locator('app-store-product-card')).toHaveCount(3);
  await page.getByRole('searchbox').fill('तेल');
  await expect(page.locator('app-store-product-card')).toHaveCount(1);
  await page.getByRole('searchbox').fill('missing');
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.locator('app-store-product-card')).toHaveCount(4);
});
test('choose a pack explicitly from a mobile card', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/products');
  await page.getByRole('button', { name: 'Choose pack for Makhana', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Choose pack for Makhana' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: '1 kg', exact: true }).click();
  await dialog.getByRole('spinbutton', { name: 'Quantity', exact: true }).fill('3');
  await dialog.getByRole('button', { name: 'Add to order list' }).click();
  await dialog.getByRole('link', { name: 'View list', exact: true }).click();
  await expect(page.getByText('1 kg × 3', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('1 kg × 3', { exact: true })).toBeVisible();
});
test('edit quantities and packs, then undo removal', async ({ page }) => {
  await page.goto('/products/makhana');
  await page.getByRole('button', { name: 'Add to order list', exact: true }).click();
  await page.goto('/order-list');
  await page.getByRole('button', { name: 'Increase Makhana 250 g' }).click();
  await expect(page.getByText('250 g × 2', { exact: true })).toBeVisible();
  await page.getByLabel('Pack size', { exact: true }).selectOption('500 g');
  await expect(page.getByText('500 g × 2', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Remove Makhana 500 g' }).click();
  await expect(
    page.getByRole('heading', { name: 'Your list is ready for something good.' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Undo removal' }).click();
  await expect(page.getByText('500 g × 2', { exact: true })).toBeVisible();
});
test('invalid quantities cannot change the list', async ({ page }) => {
  await page.goto('/products/makhana');
  await page.getByRole('spinbutton', { name: 'Quantity', exact: true }).fill('0');
  await page.getByRole('button', { name: 'Add to order list', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('whole quantity');
  await page.goto('/order-list');
  await expect(
    page.getByRole('heading', { name: 'Your list is ready for something good.' }),
  ).toBeVisible();
});
test('bulk requests preserve product and ask for measured quantities', async ({ page }) => {
  await page.goto('/products/coconut-oil');
  await page.getByRole('button', { name: 'Bulk', exact: true }).click();
  await page.getByRole('link', { name: 'Request a bulk quote' }).click();
  await expect(page.getByLabel('Product', { exact: true })).toHaveValue('Coconut Oil');
  await expect(page.getByLabel('Quantity needed (kg or litres) *')).toBeVisible();
});
test('unconfigured contact is explained up front and enquiry can be reviewed', async ({ page }) => {
  await page.goto('/contact');
  const form = page.locator('form');
  await expect(
    form.getByText('WhatsApp enquiries are not available yet.', { exact: false }),
  ).toBeVisible();
  await form.getByRole('button', { name: 'Review enquiry', exact: true }).click();
  await expect(form.getByRole('alert')).toContainText('highlighted fields');
  await expect(form.getByLabel('Name *', { exact: true })).toBeFocused();
  await form.getByLabel('Name *', { exact: true }).fill('Test Visitor');
  await form.getByLabel('Mobile number *').fill('9999999999');
  await form.getByLabel('Message *', { exact: true }).fill('Please share availability.');
  await form.getByRole('button', { name: 'Review enquiry', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Review your enquiry' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('pre')).toContainText('Please share availability.');
  await expect(dialog.getByRole('button', { name: 'Open WhatsApp', exact: true })).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: 'Copy enquiry', exact: true })).toBeVisible();
  const stored = await page.evaluate(() => JSON.stringify(localStorage));
  expect(stored).not.toContain('Test Visitor');
  expect(stored).not.toContain('9999999999');
});
test('language preference translates controls and survives navigation', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to Hindi' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  await page.goto('/products');
  await expect(page.getByRole('heading', { name: 'सभी उत्पाद', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Switch to English' }).click();
  await expect(page.getByRole('heading', { name: 'All products', exact: true })).toBeVisible();
});
test('mobile menu supports keyboard dismissal', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Main navigation' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeFocused();
});
test('product schema clears on client navigation', async ({ page }) => {
  await page.goto('/products/makhana');
  await expect(page.locator('#json-page')).toHaveCount(1);
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'About', exact: true })
    .click();
  await expect(page.locator('#json-page')).toHaveCount(0);
  await expect(page).toHaveTitle(/About Harsh Traders/);
});
test('image viewer supports zoom and Escape', async ({ page }) => {
  await page.goto('/products/makhana');
  await page.getByRole('button', { name: 'Enlarge product image' }).click();
  const dialog = page.getByRole('dialog', { name: 'Makhana image viewer' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Fit image', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Enlarge product image' })).toBeFocused();
});
for (const width of [360, 390, 768, 1440])
  test(`responsive pages at ${width}px`, async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      '/',
      '/products',
      '/products/makhana',
      '/wholesale',
      '/about',
      '/contact',
      '/order-list',
    ]) {
      await page.goto(route);
      await expect(page.locator('h1')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await expect
        .poll(() =>
          page
            .locator('img')
            .evaluateAll((images) =>
              images.every(
                (img) =>
                  (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0,
              ),
            ),
        )
        .toBe(true);
      if (route === '/')
        await page.screenshot({ path: testInfo.outputPath(`home-${width}.png`), fullPage: true });
    }
    expect(errors).toEqual([]);
  });
