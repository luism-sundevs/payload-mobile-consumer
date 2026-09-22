/**
 * HTTP Client Port
 * 
 * Defines the interface that HTTP adapters must implement.
 * No concrete implementation here — only the contract.
 * 
 * This allows tests to mock the HTTP client without importing real adapters.
 */

export interface HttpClientPort {
  /**
   * Make a GET request
   * @param url Absolute URL
   * @param options Optional headers, params, etc.
   * @returns Response body as JSON
   */
  get<T>(
    url: string,
    options?: {
      headers?: Record<string, string>;
      params?: Record<string, string | number | boolean>;
      timeout?: number;
    }
  ): Promise<T>;

  /**
   * Make a POST request
   */
  post<T>(
    url: string,
    body: unknown,
    options?: {
      headers?: Record<string, string>;
      timeout?: number;
    }
  ): Promise<T>;

  /**
   * Make a request and return raw response (for custom handling)
   */
  request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    url: string,
    options?: {
      body?: unknown;
      headers?: Record<string, string>;
      timeout?: number;
    }
  ): Promise<T>;
}

/**
 * Errors that HttpClient may throw
 */
export class HttpError extends Error {
  constructor(
    public statusCode: number,
    public statusText: string,
    message?: string
  ) {
    super(message || `HTTP ${statusCode} ${statusText}`);
    this.name = 'HttpError';
  }
}

export class HttpTimeoutError extends Error {
  constructor(public timeout: number) {
    super(`HTTP request timed out after ${timeout}ms`);
    this.name = 'HttpTimeoutError';
  }
}

export class HttpNetworkError extends Error {
  constructor(public cause: unknown) {
    super(`Network error: ${cause instanceof Error ? cause.message : String(cause)}`);
    this.name = 'HttpNetworkError';
  }
}
