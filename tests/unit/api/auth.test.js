const { credentials, api } = require('../helpers');
const jwt = require('jsonwebtoken');
const signup = (data = credentials) => api().post('/api/auth/register').send(data);
describe('API auth', () => {
  test('01 POST register — 201 и данные пользователя', async () => {
    const res = await signup();
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: expect.any(Number), email: credentials.email, name: credentials.name, token: expect.any(String) });
    expect(jwt.verify(res.body.token, process.env.JWT_SECRET).id).toBe(res.body.id);
  });
  test('02 POST register — 400 повторный email', async () => {
    await signup().expect(201);
    const res = await signup().expect(400);
    expect(res.body.error).toBe('Email already used');
  });
  test('03 POST register — 400 короткий пароль', async () => {
    const res = await signup({ ...credentials, password: '12345' }).expect(400);
    expect(res.body.error).toBe('Password too short');
  });
  test('04 POST login — 200 и JWT', async () => {
    const registered = await signup().expect(201);
    const res = await api().post('/api/auth/login').send(credentials).expect(200);
    expect(jwt.verify(res.body.token, process.env.JWT_SECRET).id).toBe(registered.body.id);
  });
  test('05 POST login — 401 неверный пароль', async () => {
    await signup().expect(201);
    const res = await api().post('/api/auth/login').send({ ...credentials, password: 'wrong-password' }).expect(401);
    expect(res.body.error).toBe('Invalid password');
  });
  test('06 POST logout — 200 и удаление cookie', async () => {
    const registered = await signup().expect(201);
    const cookie = registered.headers['set-cookie'][0].split(';')[0];
    const res = await api().post('/api/auth/logout').set('Cookie', cookie).expect(200);
    expect(res.headers['set-cookie'].join(';')).toMatch(/token=;.*Expires=/i);
    expect(res.body.ok).toBe(true);
  });
});
