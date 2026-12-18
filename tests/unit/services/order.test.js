const service = require('../../../src/services/orderService');
const { Order } = require('../../../src/models');
const { makeUser, makeGift } = require('../helpers');

async function pair(userFields = {}, giftFields = {}) {
  return { user: await makeUser(userFields), gift: await makeGift(giftFields) };
}
async function ordered() {
  const { user, gift } = await pair();
  const order = await service.createOrder(user.id, gift.id);
  return { user, gift, order };
}
describe('orderService', () => {
  test('01 createOrder — pending, списание и склад', async () => {
    const { user, gift, order } = await ordered();
    expect(await Order.findByPk(order.id)).toMatchObject({ status: 'pending', userId: user.id, giftId: gift.id });
    expect((await user.reload()).points).toBe(50);
    expect((await gift.reload()).stock).toBe(2);
  });
  test('02 createOrder — недостаточно баллов', async () => {
    const { user, gift } = await pair({ points: 10 });
    await expect(service.createOrder(user.id, gift.id)).rejects.toThrow('Not enough points');
  });
  test('03 createOrder — нет на складе', async () => {
    const { user, gift } = await pair({}, { stock: 0 });
    await expect(service.createOrder(user.id, gift.id)).rejects.toThrow('Out of stock');
  });
  test('04 createOrder — подарок не найден', async () => {
    const user = await makeUser();
    await expect(service.createOrder(user.id, 99999)).rejects.toThrow('Gift not found');
  });
  test('05 createOrder — откат изменений при ошибке', async () => {
    const { user, gift } = await pair();
    const mock = jest.spyOn(Order, 'create').mockRejectedValueOnce(new Error('Forced insert failure'));
    try {
      await expect(service.createOrder(user.id, gift.id)).rejects.toThrow('Forced insert failure');
      expect((await user.reload()).points).toBe(100);
      expect((await gift.reload()).stock).toBe(3);
      expect(await Order.count()).toBe(0);
    } finally { mock.mockRestore(); }
  });
  test('06 getUserOrders — только заказы владельца', async () => {
    const { user, gift, order } = await ordered();
    const other = await makeUser({ email: 'other@example.test' });
    await service.createOrder(other.id, gift.id);
    const orders = await service.getUserOrders(user.id);
    expect(orders.map(o => o.id)).toEqual([order.id]);
  });
  test('07 getUserOrders — нет заказов', async () => {
    const user = await makeUser();
    expect(await service.getUserOrders(user.id)).toEqual([]);
  });
  test('08 cancelOrder — статус, возврат баллов и товара', async () => {
    const { user, gift, order } = await ordered();
    await service.cancelOrder(order.id, user.id);
    expect((await order.reload()).status).toBe('cancelled');
    expect((await user.reload()).points).toBe(100);
    expect((await gift.reload()).stock).toBe(3);
  });
  test('09 cancelOrder — доставленный заказ', async () => {
    const { user, order } = await ordered();
    await order.update({ status: 'delivered' });
    await expect(service.cancelOrder(order.id, user.id)).rejects.toThrow('Cannot cancel delivered');
  });
  test('10 cancelOrder — повторная отмена', async () => {
    const { user, gift, order } = await ordered();
    await service.cancelOrder(order.id, user.id);
    await expect(service.cancelOrder(order.id, user.id)).rejects.toThrow('Already cancelled');
    expect((await user.reload()).points).toBe(100);
    expect((await gift.reload()).stock).toBe(3);
  });
  test('11 cancelOrder — чужой заказ', async () => {
    const { order } = await ordered();
    const other = await makeUser({ email: 'other@example.test' });
    await expect(service.cancelOrder(order.id, other.id)).rejects.toThrow('Access denied');
    expect((await order.reload()).status).toBe('pending');
  });
  test('12 cancelOrder — отсутствующий заказ', async () => {
    const user = await makeUser();
    await expect(service.cancelOrder(99999, user.id)).rejects.toThrow('Order not found');
  });
});
