const { api, makeGift, register, bearer } = require('../helpers');
const { Order } = require('../../../src/models');
const service = require('../../../src/services/orderService');
async function fixture(giftFields = {}) {
  const { user, token } = await register();
  return { user, token, gift: await makeGift(giftFields) };
}
const place = (token, giftId) => api().post('/api/orders').set('Authorization', bearer(token)).send({ giftId });
describe('API orders', () => {
  test('01 POST orders — 201', async () => {
    const { user, token, gift } = await fixture();
    const res = await place(token, gift.id).expect(201);
    expect(res.body).toMatchObject({ userId: user.id, giftId: gift.id, status: 'pending' });
    expect((await user.reload()).points).toBe(50);
  });
  test('02 POST orders — 401 без токена', async () => {
    const gift = await makeGift();
    await api().post('/api/orders').send({ giftId: gift.id }).expect(401);
  });
  test('03 POST orders — 400 мало баллов', async () => {
    const { token, gift } = await fixture({ priceInPoints: 150 });
    const res = await place(token, gift.id).expect(400);
    expect(res.body.error).toBe('Not enough points');
  });
  test('04 GET orders/my — 200 только свои', async () => {
    const { user, token, gift } = await fixture();
    const mine = await service.createOrder(user.id, gift.id);
    const other = await register({ email: 'other@example.test' });
    await service.createOrder(other.user.id, gift.id);
    const res = await api().get('/api/orders/my').set('Authorization', bearer(token)).expect(200);
    expect(res.body.map(o => o.id)).toEqual([mine.id]);
  });
  test('05 GET orders/my — 401 без токена', async () => {
    await api().get('/api/orders/my').expect(401);
  });
  test('06 DELETE orders/:id — 200 и отмена', async () => {
    const { user, token, gift } = await fixture();
    const order = await service.createOrder(user.id, gift.id);
    const res = await api().delete(`/api/orders/${order.id}`).set('Authorization', bearer(token)).expect(200);
    expect(res.body.status).toBe('cancelled');
    expect((await Order.findByPk(order.id)).status).toBe('cancelled');
  });
  test('07 DELETE orders/:id — 400 чужой заказ', async () => {
    const { user, gift } = await fixture();
    const order = await service.createOrder(user.id, gift.id);
    const other = await register({ email: 'other@example.test' });
    const res = await api().delete(`/api/orders/${order.id}`).set('Authorization', bearer(other.token)).expect(400);
    expect(res.body.error).toBe('Access denied');
    expect((await order.reload()).status).toBe('pending');
  });
});
