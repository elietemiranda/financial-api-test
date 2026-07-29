import { test, expect } from '../../src/fixtures/base.fixture';

/**
 * Semanada (Weekly Financial Control) API Tests
 *
 * Simulates weekly financial record management using:
 * - JSONPlaceholder: CRUD operations for weekly records (mapped from /posts and /todos)
 * - httpbin.org: Authentication flows and network behavior simulation
 *
 * Domain mapping:
 * - /todos → weekly financial entries (income/expense per week)
 * - /posts → detailed weekly reports
 * - httpbin /basic-auth → login simulation
 * - httpbin /delay → slow response handling
 * - httpbin /status → error code simulation
 */

const HTTPBIN_BASE = 'https://httpbin.org';

test.describe('Semanada - Authentication', () => {
  test('should authenticate successfully with valid credentials', async ({ authHelper }) => {
    const token = await authHelper.login('admin', 'secret123');

    expect(token).toBeTruthy();
    expect(typeof token).toBe('string');
    expect(token).toContain('mock-jwt-token');
  });

  test('should reject authentication with invalid credentials', async ({ authHelper }) => {
    const status = await authHelper.loginWithInvalidCredentials();

    expect(status).toBe(401);
  });

  test('should return auth headers after successful login', async ({ authHelper }) => {
    await authHelper.login();
    const headers = authHelper.getAuthHeaders();

    expect(headers).toHaveProperty('Authorization');
    expect(headers.Authorization).toContain('Bearer');
  });

  test('should throw error when getting token before login', async ({ authHelper }) => {
    expect(() => authHelper.getToken()).toThrow('Not authenticated');
  });
});

test.describe('Semanada - List Weekly Records', () => {
  test('should list all weekly entries for a user', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<Array<{
      userId: number;
      id: number;
      title: string;
      completed: boolean;
    }>>('/todos?userId=1');

    expect(status).toBe(200);
    expect(body).toBeInstanceOf(Array);
    expect(body.length).toBeGreaterThan(0);
    body.forEach((entry) => {
      expect(entry.userId).toBe(1);
      expect(entry).toHaveProperty('id');
      expect(entry).toHaveProperty('title');
      expect(entry).toHaveProperty('completed');
    });
  });

  test('should paginate weekly records using _start and _limit', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<Array<{ id: number }>>('/todos?_start=0&_limit=5');

    expect(status).toBe(200);
    expect(body).toHaveLength(5);
    expect(body[0].id).toBe(1);
  });

  test('should get second page of records', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<Array<{ id: number }>>('/todos?_start=5&_limit=5');

    expect(status).toBe(200);
    expect(body).toHaveLength(5);
    expect(body[0].id).toBe(6);
  });

  test('should return empty array for offset beyond total', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<Array<unknown>>('/todos?_start=9999&_limit=5');

    expect(status).toBe(200);
    expect(body).toHaveLength(0);
  });
});

test.describe('Semanada - Get Single Record', () => {
  test('should get a specific weekly record by ID', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<{
      userId: number;
      id: number;
      title: string;
      completed: boolean;
    }>('/todos/1');

    expect(status).toBe(200);
    expect(body.id).toBe(1);
    expect(body.userId).toBeDefined();
    expect(body.title).toBeTruthy();
    expect(typeof body.completed).toBe('boolean');
  });

  test('should return 404 for non-existent record', async ({ requestHelper }) => {
    const { status } = await requestHelper.get('/todos/9999');

    expect(status).toBe(404);
  });
});

test.describe('Semanada - Create Weekly Record', () => {
  test('should create a new weekly financial entry', async ({ requestHelper }) => {
    const newEntry = {
      userId: 1,
      title: 'Semana 01 - Controle de gastos alimentação',
      completed: false,
    };

    const { status, body } = await requestHelper.post<{
      id: number;
      userId: number;
      title: string;
      completed: boolean;
    }>('/todos', newEntry);

    expect(status).toBe(201);
    expect(body.id).toBeDefined();
    expect(body.userId).toBe(newEntry.userId);
    expect(body.title).toBe(newEntry.title);
    expect(body.completed).toBe(false);
  });

  test('should create a weekly report with detailed description', async ({ requestHelper }) => {
    const report = {
      userId: 1,
      title: 'Relatório Semana 04 - Janeiro 2025',
      body: 'Resumo: Receitas R$5.200 | Despesas R$3.800 | Saldo R$1.400. Meta de economia atingida.',
    };

    const { status, body } = await requestHelper.post<{
      id: number;
      userId: number;
      title: string;
      body: string;
    }>('/posts', report);

    expect(status).toBe(201);
    expect(body.id).toBeDefined();
    expect(body.title).toBe(report.title);
    expect(body.body).toContain('R$5.200');
  });
});

test.describe('Semanada - Update Weekly Record', () => {
  test('should fully update a weekly entry (PUT)', async ({ requestHelper }) => {
    const updatedEntry = {
      userId: 1,
      id: 1,
      title: 'Semana 01 - Gastos revisados após conferência',
      completed: true,
    };

    const { status, body } = await requestHelper.put<{
      id: number;
      title: string;
      completed: boolean;
    }>('/todos/1', updatedEntry);

    expect(status).toBe(200);
    expect(body.title).toBe(updatedEntry.title);
    expect(body.completed).toBe(true);
  });

  test('should partially update a weekly entry (PATCH)', async ({ requestHelper }) => {
    const patch = { completed: true };

    const { status, body } = await requestHelper.patch<{
      id: number;
      completed: boolean;
    }>('/todos/1', patch);

    expect(status).toBe(200);
    expect(body.completed).toBe(true);
  });

  test('should mark weekly entry as completed', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.patch<{
      completed: boolean;
      title: string;
    }>('/todos/3', { completed: true });

    expect(status).toBe(200);
    expect(body.completed).toBe(true);
  });
});

test.describe('Semanada - Delete Weekly Record', () => {
  test('should delete a weekly record', async ({ requestHelper }) => {
    const { status } = await requestHelper.delete('/todos/1');

    expect(status).toBe(200);
  });

  test('should delete a weekly report', async ({ requestHelper }) => {
    const { status } = await requestHelper.delete('/posts/1');

    expect(status).toBe(200);
  });
});

test.describe('Semanada - Filter & Query', () => {
  test('should filter incomplete weekly entries', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<Array<{
      userId: number;
      completed: boolean;
    }>>('/todos?userId=1&completed=false');

    expect(status).toBe(200);
    body.forEach((entry) => {
      expect(entry.userId).toBe(1);
      expect(entry.completed).toBe(false);
    });
  });

  test('should filter completed weekly entries', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<Array<{
      userId: number;
      completed: boolean;
    }>>('/todos?userId=1&completed=true');

    expect(status).toBe(200);
    body.forEach((entry) => {
      expect(entry.userId).toBe(1);
      expect(entry.completed).toBe(true);
    });
  });
});

test.describe('Semanada - Network Resilience', () => {
  test('should handle delayed API responses gracefully', async ({ request }) => {
    const response = await request.get(`${HTTPBIN_BASE}/delay/1`);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.url).toContain('/delay/1');
  });

  test('should handle 500 Internal Server Error', async ({ request }) => {
    const response = await request.get(`${HTTPBIN_BASE}/status/500`);

    expect(response.status()).toBe(500);
  });

  test('should handle 429 Too Many Requests', async ({ request }) => {
    const response = await request.get(`${HTTPBIN_BASE}/status/429`);

    expect(response.status()).toBe(429);
  });

  test('should validate response headers', async ({ request }) => {
    const response = await request.get(`${HTTPBIN_BASE}/response-headers?X-Custom-Header=financial-api`);

    expect(response.status()).toBe(200);
    const headers = response.headers();
    expect(headers['x-custom-header']).toBe('financial-api');
  });
});
