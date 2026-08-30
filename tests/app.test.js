const request = require('supertest');
const app = require('../src/app');

describe('GET /api/nickname', () => {
  test('传入合法 keyword 时返回 200、昵称列表且包含关键词', async () => {
    const res = await request(app).get('/api/nickname').query({ keyword: '小明' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('keyword', '小明');
    expect(Array.isArray(res.body.nicknames)).toBe(true);
    expect(res.body.nicknames.length).toBeGreaterThan(0);
    expect(res.body.count).toBe(res.body.nicknames.length);

    // 每个生成的昵称都应包含关键词
    res.body.nicknames.forEach((nick) => {
      expect(nick).toContain('小明');
    });
  });

  test('不同请求应能生成多个互不相同的昵称', async () => {
    const res = await request(app).get('/api/nickname').query({ keyword: '猫', count: 10 });

    expect(res.status).toBe(200);
    expect(res.body.nicknames.length).toBe(10);
    const unique = new Set(res.body.nicknames);
    expect(unique.size).toBe(10);
  });

  test('缺少 keyword 时返回 400 和错误信息', async () => {
    const res = await request(app).get('/api/nickname');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('keyword 为空白字符串时返回 400', async () => {
    const res = await request(app).get('/api/nickname').query({ keyword: '   ' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('count 参数可控制生成数量', async () => {
    const res = await request(app).get('/api/nickname').query({ keyword: '程序员', count: 3 });

    expect(res.status).toBe(200);
    expect(res.body.nicknames.length).toBe(3);
  });

  test('count 参数异常时使用默认值并返回 200', async () => {
    const res = await request(app).get('/api/nickname').query({ keyword: '奶茶', count: -5 });

    expect(res.status).toBe(200);
    expect(res.body.nicknames.length).toBe(5);
  });

  test('未知路由返回 404', async () => {
    const res = await request(app).get('/api/not-exist');

    expect(res.status).toBe(404);
  });
});
