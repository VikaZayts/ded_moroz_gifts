const { test, expect, registerApi, placeOrder, cancelOrder } = require('./fixtures');
test.describe('Профиль', () => {
  test('01 имя и email', async ({ page }) => {
    const data = await registerApi(page);
    await page.goto('/profile');
    await expect(page.locator('#name')).toHaveText(data.name);
    await expect(page.getByText(`Email: ${data.email}`, { exact: true })).toBeVisible();
  });
  test('02 баланс #points', async ({ page }) => {
    await registerApi(page);
    await page.goto('/profile');
    await expect(page.locator('#points')).toHaveText('100');
  });
  test('03 заказ уменьшает баланс профиля', async ({ page }) => {
    await registerApi(page);
    await placeOrder(page);
    await page.goto('/profile');
    await expect(page.locator('#points')).toHaveText('50');
  });
  test('04 отмена восстанавливает баланс профиля', async ({ page }) => {
    await registerApi(page);
    await placeOrder(page);
    await cancelOrder(page);
    await page.goto('/profile');
    await expect(page.locator('#points')).toHaveText('100');
  });
});
