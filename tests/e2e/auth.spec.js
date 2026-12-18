const { test, expect, makeCredentials, registerApi, registerForm, loginForm } = require('./fixtures');
test.describe('Авторизация', () => {
  test('01 главная содержит заголовок Деда Мороза', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Деда Мороза/);
  });
  test('02 гостю видны ссылки входа и регистрации', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Войти' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Регистрация' })).toBeVisible();
  });
  test('03 авторизованному видны профиль, заказы, выход', async ({ page }) => {
    await registerApi(page);
    await page.goto('/');
    for (const name of ['Профиль', 'Мои заказы', 'Выйти']) await expect(page.getByRole('link', { name })).toBeVisible();
  });
  test('04 регистрация содержит три поля', async ({ page }) => {
    await page.goto('/register');
    for (const name of ['name', 'email', 'password']) await expect(page.locator(`input[name="${name}"]`)).toBeVisible();
  });
  test('05 регистрация — профиль и 100 баллов', async ({ page }) => {
    await registerForm(page, makeCredentials());
    await expect(page).toHaveURL(/\/profile$/);
    await expect(page.locator('#points')).toHaveText('100');
  });
  test('06 дублирующий email — ошибка', async ({ page }) => {
    const data = await registerApi(page);
    await page.context().clearCookies();
    await registerForm(page, data);
    await expect(page.locator('#error')).toHaveText('Email already used');
  });
  test('07 правильный вход — профиль', async ({ page }) => {
    const data = await registerApi(page);
    await page.context().clearCookies();
    await loginForm(page, data);
    await expect(page).toHaveURL(/\/profile$/);
  });
  test('08 неверный пароль — ошибка', async ({ page }) => {
    const data = await registerApi(page);
    await page.context().clearCookies();
    await loginForm(page, { ...data, password: 'wrong-password' });
    await expect(page.locator('#error')).toHaveText('Invalid password');
  });
  test('09 выход возвращает на главную', async ({ page }) => {
    await registerApi(page);
    await page.goto('/');
    await page.getByRole('link', { name: 'Выйти' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('link', { name: 'Войти' })).toBeVisible();
  });
  test('10 гость в профиле — редирект на login', async ({ page }) => {
    await page.goto('/profile');
    await expect(page).toHaveURL(/\/login$/);
  });
});
