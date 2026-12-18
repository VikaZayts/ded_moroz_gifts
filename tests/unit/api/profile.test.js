const { api, register, bearer, credentials } = require('../helpers');
describe('API profile', () => {
  test('01 GET me — 200 и данные профиля', async () => {
    const { user, token } = await register();
    const res = await api().get('/api/me').set('Authorization', bearer(token)).expect(200);
    expect(res.body).toMatchObject({ id: user.id, email: credentials.email, name: credentials.name, points: 100 });
  });
  test('02 GET me — без passwordHash', async () => {
    const { token } = await register();
    const res = await api().get('/api/me').set('Authorization', bearer(token)).expect(200);
    expect(res.body).not.toHaveProperty('passwordHash');
  });
  test('03 GET me — 401 без авторизации', async () => {
    await api().get('/api/me').expect(401);
  });
});
