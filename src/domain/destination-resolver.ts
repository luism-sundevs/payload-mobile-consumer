/**
 * DestinationResolver
 * 
 * Maps CMS destinations (paths, deep links, external URLs) to navigation actions.
 * Handles graceful fallback for non-existent routes.
 * 
 * Risks:
 * - D1: CMS link → non-existent route silent no-op (should fail safely)
 * - D2: casamaiz:// deep link fails (should validate scheme)
 * - D3: External website fallback (should preserve URL)
 */

/**
 * Navigation destination from CMS
 */
export interface Destination {
  key?: string;
  label?: string;
  path?: string;
  supportedPlatforms?: Array<'ios' | 'android' | 'web'>;
}

/**
 * Resolved navigation target
 */
export interface ResolvedDestination {
  type: 'internal' | 'deeplink' | 'external' | 'fallback';
  target: string;
  isValid: boolean;
  reason?: string;
}

/**
 * Registry of valid internal routes
 * Prevents silent no-op navigation (D1)
 */
export class RouteRegistry {
  private routes: Set<string>;

  constructor(initialRoutes: string[] = []) {
    this.routes = new Set([
      'home',
      'menu',
      'privacy',
      'about',
      'contact',
      ...initialRoutes,
    ]);
  }

  isValidRoute(route: string): boolean {
    return this.routes.has(route);
  }

  register(route: string) {
    this.routes.add(route);
  }

  listRoutes(): string[] {
    return Array.from(this.routes);
  }
}

/**
 * DestinationResolver
 * Maps CMS destinations to actionable navigation
 */
export class DestinationResolver {
  private routeRegistry: RouteRegistry;
  private deeplinkScheme: string = 'casamaiz://';

  constructor(routeRegistry?: RouteRegistry) {
    this.routeRegistry = routeRegistry || new RouteRegistry();
  }

  /**
   * Resolve a CMS destination to a navigation action
   * Risk D1: Silent no-op → explicit invalid status
   * Risk D2: Deep link validation
   * Risk D3: External fallback
   */
  resolve(destination: Destination | null, platform: 'ios' | 'android' = 'android'): ResolvedDestination {
    // Null destination → fallback
    if (!destination) {
      return {
        type: 'fallback',
        target: 'home',
        isValid: true,
        reason: 'Destination not provided',
      };
    }

    // Check platform support
    if (destination.supportedPlatforms && !destination.supportedPlatforms.includes(platform)) {
      return {
        type: 'fallback',
        target: 'home',
        isValid: false,
        reason: `Platform ${platform} not supported for this destination`,
      };
    }

    // Try path first
    if (destination.path) {
      const resolved = this.resolvePath(destination.path);
      // Return the result even if invalid (don't fall through to key)
      // This ensures we preserve the type (deeplink/external/internal)
      if (resolved.type !== 'internal' || resolved.isValid) {
        return resolved;
      }
    }

    // Try key second (for backward compat), but only if path doesn't exist or is invalid internal
    if (destination.key) {
      const resolved = this.resolveKey(destination.key);
      if (resolved.isValid) {
        return resolved;
      }
    }

    // If we have a path that resolved but was invalid, return that
    // Otherwise fallback to home
    if (destination.path) {
      const pathResolved = this.resolvePath(destination.path);
      if (!pathResolved.isValid) {
        return pathResolved;
      }
    }

    return {
      type: 'fallback',
      target: 'home',
      isValid: false,
      reason: `No valid destination found for path=${destination.path}, key=${destination.key}`,
    };
  }

  /**
   * Resolve path-based destination
   * Risk D1: Invalid internal route → explicit
   * Risk D2: Deep link support
   * Risk D3: External URL support (with validation)
   */
  private resolvePath(path: string): ResolvedDestination {
    // Deep link: casamaiz://...
    if (path.startsWith(this.deeplinkScheme)) {
      const route = path.substring(this.deeplinkScheme.length);
      if (this.routeRegistry.isValidRoute(route)) {
        return {
          type: 'deeplink',
          target: route,
          isValid: true,
        };
      }
      return {
        type: 'deeplink',
        target: route,
        isValid: false,
        reason: `Deep link route not registered: ${route}`,
      };
    }

    // External URL: http(s)://
    if (path.startsWith('http://') || path.startsWith('https://')) {
      // Validate URL format
      if (!this.isValidUrl(path)) {
        return {
          type: 'external',
          target: path,
          isValid: false,
          reason: `Malformed URL: ${path}`,
        };
      }
      return {
        type: 'external',
        target: path,
        isValid: true,
      };
    }

    // Internal route (relative path)
    const route = path.startsWith('/') ? path.substring(1) : path;
    if (this.routeRegistry.isValidRoute(route)) {
      return {
        type: 'internal',
        target: route,
        isValid: true,
      };
    }

    // Invalid internal route
    return {
      type: 'internal',
      target: 'home', // Fallback target
      isValid: false,
      reason: `Route not found: ${route}. Valid routes: ${this.routeRegistry.listRoutes().join(', ')}`,
    };
  }

  /**
   * Validate URL format (basic check for spaces and obvious errors)
   */
  private isValidUrl(url: string): boolean {
    // Reject URLs with spaces
    if (url.includes(' ')) {
      return false;
    }
    // Try to create a URL object (will throw if invalid)
    try {
      const parsed = new URL(url);
      return Boolean(parsed.href);
    } catch {
      return false;
    }
  }

  /**
   * Resolve key-based destination (legacy CMS)
   */
  private resolveKey(key: string): ResolvedDestination {
    // Simple mapping: key → route
    const keyToRoute: Record<string, string> = {
      home: 'home',
      menu: 'menu',
      privacy: 'privacy',
      about: 'about',
      contact: 'contact',
    };

    const route = keyToRoute[key];
    if (route && this.routeRegistry.isValidRoute(route)) {
      return {
        type: 'internal',
        target: route,
        isValid: true,
      };
    }

    return {
      type: 'internal',
      target: route || key,
      isValid: false,
      reason: `Unknown key: ${key}`,
    };
  }

  /**
   * Validate destination before rendering
   * Risk D1: Fail fast instead of silent no-op
   */
  validate(destination: Destination | null): { valid: boolean; reason?: string } {
    if (!destination) {
      return { valid: true, reason: 'Null destination is valid (will fallback to home)' };
    }

    if (!destination.path && !destination.key) {
      return { valid: false, reason: 'Destination has neither path nor key' };
    }

    return { valid: true };
  }

  /**
   * Register custom routes
   */
  registerRoute(route: string) {
    this.routeRegistry.register(route);
  }

  /**
   * Register multiple routes
   */
  registerRoutes(routes: string[]) {
    routes.forEach((r) => this.registerRoute(r));
  }
}

/**
 * Global resolver singleton
 */
export const destinationResolver = new DestinationResolver();

export default DestinationResolver;
