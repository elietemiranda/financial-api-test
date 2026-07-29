import { test, expect } from '../../src/fixtures/base.fixture';

/**
 * Home Dashboard API Tests
 *
 * Simulates the financial dashboard home page endpoints using JSONPlaceholder.
 * Maps JSONPlaceholder resources to financial domain concepts:
 * - /users → client profiles (financial advisors/clients)
 * - /posts → financial transactions/entries
 * - /comments → transaction notes/observations
 * - /todos → pending financial tasks
 */

test.describe('Home Dashboard - Client Profiles', () => {
  test('should list all clients', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<Array<{ id: number; name: string; email: string }>>('/users');

    expect(status).toBe(200);
    expect(body).toBeInstanceOf(Array);
    expect(body.length).toBeGreaterThan(0);
    expect(body[0]).toHaveProperty('id');
    expect(body[0]).toHaveProperty('name');
    expect(body[0]).toHaveProperty('email');
  });

  test('should get a specific client by ID', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<{ id: number; name: string; email: string; phone: string }>('/users/1');

    expect(status).toBe(200);
    expect(body.id).toBe(1);
    expect(body.name).toBeTruthy();
    expect(body.email).toContain('@');
  });

  test('should return 404 for non-existent client', async ({ requestHelper }) => {
    const { status } = await requestHelper.get('/users/9999');

    expect(status).toBe(404);
  });
});

test.describe('Home Dashboard - Financial Entries', () => {
  test('should list all financial entries', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<Array<{ id: number; userId: number; title: string; body: string }>>('/posts');

    expect(status).toBe(200);
    expect(body).toBeInstanceOf(Array);
    expect(body.length).toBe(100);
  });

  test('should filter entries by client (userId)', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<Array<{ userId: number }>>('/posts?userId=1');

    expect(status).toBe(200);
    expect(body).toBeInstanceOf(Array);
    expect(body.length).toBeGreaterThan(0);
    body.forEach((entry) => {
      expect(entry.userId).toBe(1);
    });
  });

  test('should create a new financial entry', async ({ requestHelper }) => {
    const newEntry = {
      userId: 1,
      title: 'Receita mensal - Janeiro 2025',
      body: 'Salário líquido depositado na conta principal',
    };

    const { status, body } = await requestHelper.post<{ id: number; userId: number; title: string }>('/posts', newEntry);

    expect(status).toBe(201);
    expect(body.id).toBeDefined();
    expect(body.userId).toBe(newEntry.userId);
    expect(body.title).toBe(newEntry.title);
  });

  test('should update an existing financial entry', async ({ requestHelper }) => {
    const updatedEntry = {
      id: 1,
      userId: 1,
      title: 'Receita mensal - Janeiro 2025 (corrigido)',
      body: 'Valor atualizado após conferência bancária',
    };

    const { status, body } = await requestHelper.put<{ title: string }>('/posts/1', updatedEntry);

    expect(status).toBe(200);
    expect(body.title).toBe(updatedEntry.title);
  });

  test('should partially update a financial entry', async ({ requestHelper }) => {
    const patch = { title: 'Despesa reclassificada' };

    const { status, body } = await requestHelper.patch<{ title: string }>('/posts/1', patch);

    expect(status).toBe(200);
    expect(body.title).toBe(patch.title);
  });

  test('should delete a financial entry', async ({ requestHelper }) => {
    const { status } = await requestHelper.delete('/posts/1');

    expect(status).toBe(200);
  });
});

test.describe('Home Dashboard - Entry Notes', () => {
  test('should list notes for a specific entry', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<Array<{ postId: number; id: number; name: string; email: string; body: string }>>('/posts/1/comments');

    expect(status).toBe(200);
    expect(body).toBeInstanceOf(Array);
    expect(body.length).toBeGreaterThan(0);
    body.forEach((comment) => {
      expect(comment.postId).toBe(1);
    });
  });

  test('should filter notes by entry ID via query param', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<Array<{ postId: number }>>('/comments?postId=1');

    expect(status).toBe(200);
    body.forEach((comment) => {
      expect(comment.postId).toBe(1);
    });
  });
});

test.describe('Home Dashboard - Pending Tasks', () => {
  test('should list all pending financial tasks', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<Array<{ id: number; userId: number; title: string; completed: boolean }>>('/todos');

    expect(status).toBe(200);
    expect(body).toBeInstanceOf(Array);
    expect(body.length).toBe(200);
  });

  test('should filter incomplete tasks for a client', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<Array<{ userId: number; completed: boolean }>>('/todos?userId=1&completed=false');

    expect(status).toBe(200);
    body.forEach((task) => {
      expect(task.userId).toBe(1);
      expect(task.completed).toBe(false);
    });
  });

  test('should filter completed tasks for a client', async ({ requestHelper }) => {
    const { status, body } = await requestHelper.get<Array<{ userId: number; completed: boolean }>>('/todos?userId=1&completed=true');

    expect(status).toBe(200);
    body.forEach((task) => {
      expect(task.userId).toBe(1);
      expect(task.completed).toBe(true);
    });
  });
});
