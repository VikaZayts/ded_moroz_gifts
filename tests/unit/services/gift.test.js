const service = require('../../../src/services/giftService');
const { Gift } = require('../../../src/models');
const { makeGift } = require('../helpers');

describe('giftService', () => {
  test('01 getAllGifts — пустой каталог', async () => {
    expect(await service.getAllGifts()).toEqual([]);
  });
  test('02 getAllGifts — все подарки по id', async () => {
    await makeGift({ id: 20, title: 'Второй' });
    await makeGift({ id: 10, title: 'Первый' });
    const list = await service.getAllGifts();
    expect(list.map(g => g.id)).toEqual([10, 20]);
  });
  test('03 getGiftById — существующий id', async () => {
    const gift = await makeGift();
    expect(await service.getGiftById(gift.id)).toMatchObject({ id: gift.id, title: gift.title });
  });
  test('04 getGiftById — отсутствующий id', async () => {
    expect(await service.getGiftById(99999)).toBeNull();
  });
  test('05 createGift — поля и stock по умолчанию', async () => {
    const fields = { title: 'Шар', description: 'Игрушка', imageUrl: '/images/ball.png', priceInPoints: 20 };
    const gift = await service.createGift(fields);
    expect(await Gift.findByPk(gift.id)).toMatchObject({ ...fields, stock: 10 });
  });
  test('06 createGift — картинка по умолчанию', async () => {
    const gift = await service.createGift({ title: 'Шар', priceInPoints: 20 });
    expect(gift.imageUrl).toBe('/images/default-gift.png');
  });
  test('07 createGift — обязательные поля', async () => {
    await expect(service.createGift({ priceInPoints: 20 })).rejects.toThrow('Missing fields');
    await expect(service.createGift({ title: 'Шар' })).rejects.toThrow('Missing fields');
    expect(await Gift.count()).toBe(0);
  });
  test('08 createGift — отрицательная цена', async () => {
    await expect(service.createGift({ title: 'Шар', priceInPoints: -1 })).rejects.toThrow('Price cannot be negative');
  });
  test('09 updateGift — меняет три поля', async () => {
    const gift = await makeGift();
    const changes = { title: 'Новый', description: 'Описание', priceInPoints: 75 };
    await service.updateGift(gift.id, changes);
    expect(await Gift.findByPk(gift.id)).toMatchObject(changes);
  });
  test('10 updateGift — отсутствующий id', async () => {
    await expect(service.updateGift(99999, { title: 'Новый' })).rejects.toThrow('Gift not found');
  });
  test('11 deleteGift — удаляет запись', async () => {
    const gift = await makeGift();
    await service.deleteGift(gift.id);
    expect(await Gift.findByPk(gift.id)).toBeNull();
  });
  test('12 deleteGift — отсутствующий id', async () => {
    await expect(service.deleteGift(99999)).rejects.toThrow('Gift not found');
  });
});
