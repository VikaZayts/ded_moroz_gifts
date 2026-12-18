const { test, expect, registerApi, placeOrder, orderRow, cancelOrder } = require('./fixtures');
test.describe('Заказы', () => {
  test.beforeEach(async ({ page }) => { await registerApi(page); });
  test('01 заказ — сообщение об успехе', async ({ page }) => {
    await placeOrder(page);
    await expect(page.locator('#msg')).toHaveText('Заказ оформлен!');
  });
  test('02 баланс каталога уменьшается на цену', async ({ page }) => {
    await placeOrder(page);
    await expect(page.locator('#points')).toHaveText('50');
  });
  test('03 недостаток баллов — ошибка', async ({ page }) => {
    await page.goto('/gifts');
    await page.locator('.gift-item').filter({ has: page.getByRole('heading', { name: 'Плюшевый мишка' }) }).getByRole('button', { name: 'Оформить' }).click();
    await expect(page.locator('#msg')).toHaveText('Not enough points');
    await expect(page.locator('#points')).toHaveText('100');
  });
  test('04 заказ появляется на странице orders', async ({ page }) => {
    await placeOrder(page);
    await expect(await orderRow(page)).toBeVisible();
  });
  test('05 строка содержит название и цену', async ({ page }) => {
    await placeOrder(page);
    await expect(await orderRow(page)).toContainText(/Сладости\s+—\s+50 баллов/);
  });
  test('06 статус нового заказа pending', async ({ page }) => {
    await placeOrder(page);
    await expect((await orderRow(page)).locator('.status')).toHaveText('pending');
  });
  test('07 у pending видна кнопка отмены', async ({ page }) => {
    await placeOrder(page);
    await expect((await orderRow(page)).getByRole('button', { name: 'Отменить' })).toBeVisible();
  });
  test('08 отмена меняет статус cancelled', async ({ page }) => {
    await placeOrder(page);
    const row = await cancelOrder(page);
    await expect(row.locator('.status')).toHaveText('cancelled');
  });
  test('09 после отмены кнопка исчезает', async ({ page }) => {
    await placeOrder(page);
    const row = await cancelOrder(page);
    await expect(row.getByRole('button', { name: 'Отменить' })).toHaveCount(0);
  });
  test('10 отмена восстанавливает баланс профиля', async ({ page }) => {
    await placeOrder(page);
    await cancelOrder(page);
    await page.goto('/profile');
    await expect(page.locator('#points')).toHaveText('100');
  });
});
