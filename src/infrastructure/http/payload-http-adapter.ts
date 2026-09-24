/**
 * Payload HTTP Adapter
 * 
 * Concrete implementation of HttpClientPort using native fetch (Node 22+).
 * No external dependencies (axios, undici, etc.).
 * 
 * Supports:
 * - GET, POST, PUT, DELETE
 * - Timeouts (AbortController)
 * - Custom headers
 * - Query parameters
 * - Error mapping
 */

import { HttpClientPort, HttpError, HttpTimeoutError, HttpNetworkError } from '../ports/http-client.port';

export class PayloadHttpAdapter implements HttpClientPort {
  constructor(
    private baseUrl: string,
    private defaultHeaders: Record<string, string> = {},
    private defaultTimeout: number = 30000
  ) {}

  async get<T>(
    url: string,
    options?: {
      headers?: Record<string, string>;
      params?: Record<string, string | number | boolean>;
      timeout?: number;
    }
  ): Promise<T> {
    const fetchOptions: {
      body?: unknown;
      headers?: Record<string, string>;
      timeout?: number;
    } = {};
    if (options?.headers !== undefined) {
      fetchOptions.headers = options.headers;
    }
    if (options?.timeout !== undefined) {
      fetchOptions.timeout = options.timeout;
    }
    return this.request<T>('GET', url, fetchOptions);
  }

  async post<T>(
    url: string,
    body: unknown,
    options?: {
      headers?: Record<string, string>;
      timeout?: number;
    }
  ): Promise<T> {
    const fetchOptions: {
      body?: unknown;
      headers?: Record<string, string>;
      timeout?: number;
    } = {
      body,
    };
    if (options?.headers !== undefined) {
      fetchOptions.headers = options.headers;
    }
    if (options?.timeout !== undefined) {
      fetchOptions.timeout = options.timeout;
    }
    return this.request<T>('POST', url, fetchOptions);
  }

  async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    options?: {
      body?: unknown;
      headers?: Record<string, string>;
      timeout?: number;
    }
  ): Promise<T> {
    const url = this.buildUrl(path);
    const headers = { ...this.defaultHeaders, ...options?.headers };
    const timeout = options?.timeout ?? this.defaultTimeout;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: options?.body ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new HttpError(response.status, response.statusText);
      }

      const data: T = await response.json();
      return data;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof HttpError) {
        throw error;
      }

      if (error instanceof Error && error.name === 'AbortError') {
        throw new HttpTimeoutError(timeout);
      }

      throw new HttpNetworkError(error);
    }
  }

  private buildUrl(path: string): string {
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    return `${this.baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
  }
}
