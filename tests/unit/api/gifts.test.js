const { api, makeGift } = require('../helpers');
describe('API gifts', () => {
  test('01 GET gifts — 200 и массив', async () => {
    const gift = await makeGift();
    const res = await api().get('/api/gifts').expect(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toEqual([expect.objectContaining({ id: gift.id, title: gift.title })]);
  });
  test('02 GET gifts/:id — 200 и объект', async () => {
    const gift = await makeGift();
    const res = await api().get(`/api/gifts/${gift.id}`).expect(200);
    expect(res.body).toMatchObject({ id: gift.id, title: gift.title, priceInPoints: gift.priceInPoints });
  });
  test('03 GET gifts/:id — 404', async () => {
    await api().get('/api/gifts/99999').expect(404);
  });
});
