const { test: base, expect } = require('@playwright/test');
const { randomUUID } = require('crypto');
// Устанавливается конфигурацией Playwright и наследуется worker-процессом.
if (!process.env.SANTA_E2E_DB) throw new Error('Missing isolated E2E database path');
process.env.DB_FILE = process.env.SANTA_E2E_DB;
const { sequelize, Gift, User, Order } = require('../../src/models');
const stocks = { 'Сладости': 10, 'Книга сказок': 5, 'Плюшевый мишка': 3, 'Настольная игра': 4, 'Гирлянда': 7 };
const test = base.extend({
  database: [async ({}, use) => {
    await use(sequelize);
    await sequelize.close();
  }, { scope: 'worker' }],
  isolated: [async ({ page, database }, use) => {
    // Внешние картинки не должны зависеть от сети. onerror использует локальный файл.
    await page.route(/^https?:\/\//, route => new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort());
    await Order.destroy({ where: {} });
    await User.destroy({ where: {} });
    for (const [title, stock] of Object.entries(stocks)) await Gift.update({ stock }, { where: { title } });
    await use();
  }, { auto: true }],
});
const makeCredentials = () => ({ name: 'Аурелиу Тест', email: `test-${randomUUID()}@example.test`, password: 'Santa123!' });
async function registerApi(page, data = makeCredentials()) {
  const res = await page.request.post('/api/auth/register', { data });
  expect(res.status()).toBe(201);
  return data;
}
async function registerForm(page, data) {
  await page.goto('/register');
  for (const key of ['name', 'email', 'password']) await page.locator(`input[name="${key}"]`).fill(data[key]);
  await page.getByRole('button', { name: 'Создать аккаунт' }).click();
}
async function loginForm(page, data) {
  await page.goto('/login');
  for (const key of ['email', 'password']) await page.locator(`input[name="${key}"]`).fill(data[key]);
  await page.getByRole('button', { name: 'Войти' }).click();
}
async function placeOrder(page) {
  await page.goto('/gifts');
  await page.locator('.gift-item').filter({ has: page.getByRole('heading', { name: 'Сладости', exact: true }) }).getByRole('button', { name: 'Оформить' }).click();
  await expect(page.locator('#msg')).toHaveText('Заказ оформлен!');
  await expect(page.locator('#points')).toHaveText('50');
}
async function orderRow(page) {
  await page.goto('/orders');
  const row = page.locator('#orderList li').filter({ hasText: 'Сладости' });
  await expect(row).toHaveCount(1);
  return row;
}
async function cancelOrder(page) {
  const row = await orderRow(page);
  await row.getByRole('button', { name: 'Отменить' }).click();
  await expect(row.locator('.status')).toHaveText('cancelled');
  return row;
}
module.exports = { test, expect, makeCredentials, registerApi, registerForm, loginForm, placeOrder, orderRow, cancelOrder, Gift };
