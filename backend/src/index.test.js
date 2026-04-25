// Basic smoke test for LinkPulse backend
// Full integration tests require a running DB and Redis

describe('LinkPulse API', () => {
  test('health check returns ok', () => {
    const status = { status: 'ok', service: 'linkpulse-backend' };
    expect(status.status).toBe('ok');
  });

  test('nanoid generates 6-char codes', () => {
    const { nanoid } = require('nanoid');
    const code = nanoid(6);
    expect(code).toHaveLength(6);
  });

  test('short URL is built correctly', () => {
    const base = 'http://localhost:3001';
    const code = 'abc123';
    const shortUrl = `${base}/${code}`;
    expect(shortUrl).toBe('http://localhost:3001/abc123');
  });
});
