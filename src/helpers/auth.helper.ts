import { APIRequestContext } from '@playwright/test';

/**
 * Authentication helper for API tests.
 * Uses httpbin.org to simulate authentication flows:
 * - Basic Auth for valid credentials
 * - Bearer token validation
 * - Status code simulation for auth failures
 */
export class AuthHelper {
  private token: string | null = null;
  private readonly httpbinBase = 'https://httpbin.org';

  constructor(private request: APIRequestContext) {}

  /**
   * Simulate login using httpbin.org basic-auth endpoint.
   * Returns a mock bearer token on success.
   */
  async login(username = 'admin', password = 'secret123'): Promise<string> {
    const response = await this.request.get(
      `${this.httpbinBase}/basic-auth/${username}/${password}`,
      {
        headers: {
          Authorization: `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`,
        },
      }
    );

    if (!response.ok()) {
      throw new Error(`Login failed with status ${response.status()}`);
    }

    const body = await response.json();
    // httpbin returns { authenticated: true, user: "admin" }
    if (body.authenticated) {
      this.token = `mock-jwt-token-${Date.now()}`;
      return this.token;
    }

    throw new Error('Authentication failed');
  }

  /**
   * Simulate login failure using httpbin.org status endpoint.
   */
  async loginWithInvalidCredentials(): Promise<number> {
    const response = await this.request.get(
      `${this.httpbinBase}/basic-auth/admin/secret123`,
      {
        headers: {
          Authorization: `Basic ${Buffer.from('wrong:credentials').toString('base64')}`,
        },
      }
    );

    return response.status();
  }

  /**
   * Returns stored token or throws if not authenticated.
   */
  getToken(): string {
    if (!this.token) {
      throw new Error('Not authenticated. Call login() first.');
    }
    return this.token;
  }

  /**
   * Returns authorization headers for authenticated requests.
   */
  getAuthHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.getToken()}`,
    };
  }
}
