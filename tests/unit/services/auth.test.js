const auth = require('../../../src/services/authService');
const { User } = require('../../../src/models');
const { credentials, register } = require('../helpers');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

describe('authService', () => {
  test('01 register — создаёт пользователя и токен', async () => {
    const { user, token } = await register();
    const saved = await User.findByPk(user.id);
    expect(saved).toMatchObject({ email: credentials.email, name: credentials.name });
    expect(saved.passwordHash).not.toBe(credentials.password);
    expect(await bcrypt.compare(credentials.password, saved.passwordHash)).toBe(true);
    expect(jwt.verify(token, process.env.JWT_SECRET).id).toBe(user.id);
  });
  test('02 register — повторный email', async () => {
    await register();
    await expect(register()).rejects.toThrow('Email already used');
    expect(await User.count()).toBe(1);
  });
  test('03 register — короткий пароль', async () => {
    await expect(register({ password: '12345' })).rejects.toThrow('Password too short');
    expect(await User.count()).toBe(0);
  });
  test('04 register — стартовые 100 баллов', async () => {
    const { user } = await register();
    expect((await User.findByPk(user.id)).points).toBe(100);
  });
  test('05 login — валидный JWT', async () => {
    const { user } = await register();
    const { token } = await auth.login(credentials);
    expect(jwt.verify(token, process.env.JWT_SECRET).id).toBe(user.id);
  });
  test('06 login — пользователь не найден', async () => {
    await expect(auth.login(credentials)).rejects.toThrow('User not found');
  });
  test('07 login — неверный пароль', async () => {
    await register();
    await expect(auth.login({ ...credentials, password: 'wrong-password' })).rejects.toThrow('Invalid password');
  });
  test('08 verifyToken — payload содержит id', async () => {
    const token = jwt.sign({ id: 42 }, process.env.JWT_SECRET);
    expect(auth.verifyToken(token)).toMatchObject({ id: 42 });
  });
});
