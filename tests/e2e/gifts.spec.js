const { test, expect, registerApi, Gift } = require('./fixtures');
test.describe('Подарки', () => {
  test('01 каталог открывается и содержит список', async ({ page }) => {
    await page.goto('/gifts');
    await expect(page.getByRole('heading', { name: 'Каталог подарков' })).toBeVisible();
    await expect(page.locator('#giftList')).toBeVisible();
  });
  test('02 не менее пяти сидированных подарков', async ({ page }) => {
    await page.goto('/gifts');
    expect(await page.locator('.gift-item').count()).toBeGreaterThanOrEqual(5);
  });
  test('03 у каждой картинки непустой src', async ({ page }) => {
    await page.goto('/gifts');
    const imgs = page.locator('.gift-item img');
    expect(await imgs.count()).toBeGreaterThanOrEqual(5);
    for (const img of await imgs.all()) await expect(img).toHaveAttribute('src', /\S+/);
  });
  test('04 битая ссылка заменяется локальной картинкой', async ({ page }) => {
    await page.goto('/gifts');
    const image = page.locator('.gift-item img').first();
    await expect(image).toHaveAttribute('src', '/images/default-gift.png');
    await image.evaluate(img => { img.src = '/images/non-existent-test.png'; });
    await expect(image).toHaveAttribute('src', '/images/default-gift.png');
    await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  });
  test('05 гостю недоступны кнопки оформления', async ({ page }) => {
    await page.goto('/gifts');
    await expect(page.getByRole('button', { name: 'Оформить' })).toHaveCount(0);
  });
  test('06 авторизованному доступны кнопки для stock > 0', async ({ page }) => {
    await registerApi(page);
    await Gift.update({ stock: 0 }, { where: { title: 'Гирлянда' } });
    await page.goto('/gifts');
    const cards = page.locator('.gift-item');
    for (const card of await cards.all()) {
      const button = card.getByRole('button', { name: 'Оформить' });
      if ((await card.textContent()).includes('В наличии: 0')) await expect(button).toBeDisabled();
      else { await expect(button).toBeVisible(); await expect(button).toBeEnabled(); }
    }
  });
});
