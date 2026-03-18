import { test, expect } from '@playwright/test';

test.describe('API Endpoints', () => {
  test('health endpoint returns 200 with status', async ({ request }) => {
    const response = await request.get('/api/health');
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.status).toBe('healthy');
    expect(body.timestamp).toBeDefined();
    expect(body.uptime).toBeGreaterThan(0);
  });

  test('auth-check returns 401 when not authenticated', async ({ request }) => {
    const response = await request.get('/api/auth-check');
    // Should return 401 or indicate not authenticated
    const status = response.status();
    expect([200, 401]).toContain(status);

    if (status === 200) {
      const body = await response.json();
      expect(body.authenticated).toBe(false);
    }
  });

  test('tools API returns 401 without auth', async ({ request }) => {
    const response = await request.post('/api/tools/hs-code', {
      data: { query: 'test' },
    });
    expect(response.status()).toBe(401);
  });
});
