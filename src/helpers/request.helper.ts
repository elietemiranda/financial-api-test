import { APIRequestContext, APIResponse } from '@playwright/test';

/**
 * Request helper wrapping common HTTP operations with logging and validation.
 */
export class RequestHelper {
  constructor(private request: APIRequestContext) {}

  /**
   * Perform a GET request and return parsed response.
   */
  async get<T = unknown>(endpoint: string, options?: { headers?: Record<string, string> }): Promise<{ status: number; body: T }> {
    const response = await this.request.get(endpoint, {
      headers: options?.headers,
    });
    return this.parseResponse<T>(response);
  }

  /**
   * Perform a POST request with JSON body.
   */
  async post<T = unknown>(endpoint: string, data: unknown, options?: { headers?: Record<string, string> }): Promise<{ status: number; body: T }> {
    const response = await this.request.post(endpoint, {
      data,
      headers: options?.headers,
    });
    return this.parseResponse<T>(response);
  }

  /**
   * Perform a PUT request with JSON body.
   */
  async put<T = unknown>(endpoint: string, data: unknown, options?: { headers?: Record<string, string> }): Promise<{ status: number; body: T }> {
    const response = await this.request.put(endpoint, {
      data,
      headers: options?.headers,
    });
    return this.parseResponse<T>(response);
  }

  /**
   * Perform a PATCH request with partial JSON body.
   */
  async patch<T = unknown>(endpoint: string, data: unknown, options?: { headers?: Record<string, string> }): Promise<{ status: number; body: T }> {
    const response = await this.request.patch(endpoint, {
      data,
      headers: options?.headers,
    });
    return this.parseResponse<T>(response);
  }

  /**
   * Perform a DELETE request.
   */
  async delete(endpoint: string, options?: { headers?: Record<string, string> }): Promise<{ status: number }> {
    const response = await this.request.delete(endpoint, {
      headers: options?.headers,
    });
    return { status: response.status() };
  }

  /**
   * Parse API response into typed object.
   */
  private async parseResponse<T>(response: APIResponse): Promise<{ status: number; body: T }> {
    const status = response.status();
    const text = await response.text();

    let body: T;
    try {
      body = JSON.parse(text) as T;
    } catch {
      body = text as unknown as T;
    }

    return { status, body };
  }
}
