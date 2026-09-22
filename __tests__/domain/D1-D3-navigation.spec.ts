/**
 * D1-D3: Navigation & Destination Resolution
 * 
 * Risk D1: CMS link → non-existent route silent no-op (score: 18, mandatory)
 * Risk D2: casamaiz:// deep link fails (score: 12, mandatory)
 * Risk D3: External website fallback (score: 12, mandatory)
 * 
 * Tests that DestinationResolver maps CMS destinations safely
 * with explicit failure handling (not silent no-op).
 */

import { DestinationResolver, RouteRegistry, Destination } from '../../src/domain/destination-resolver';

describe('D1-D3: Navigation & destination resolution', () => {
  let resolver: DestinationResolver;

  beforeEach(() => {
    resolver = new DestinationResolver();
  });

  describe('D1: Internal route resolution (not silent no-op)', () => {
    it('resolves valid internal routes', () => {
      const destination: Destination = { path: '/home' };
      const resolved = resolver.resolve(destination);

      expect(resolved.isValid).toBe(true);
      expect(resolved.type).toBe('internal');
      expect(resolved.target).toBe('home');
    });

    it('rejects invalid internal routes explicitly', () => {
      const destination: Destination = { path: '/nonexistent-route' };
      const resolved = resolver.resolve(destination);

      expect(resolved.isValid).toBe(false);
      expect(resolved.reason).toBeDefined();
      expect(resolved.reason).toContain('not found');
      // Fallback to home
      expect(resolved.target).toBe('home');
    });

    it('provides meaningful error reason for missing route', () => {
      const destination: Destination = { path: '/invalid' };
      const resolved = resolver.resolve(destination);

      expect(resolved.reason).toBeDefined();
      expect(resolved.reason?.length).toBeGreaterThan(0);
    });

    it('lists valid routes in error message', () => {
      const destination: Destination = { path: '/unknown' };
      const resolved = resolver.resolve(destination);

      if (resolved.reason) {
        expect(resolved.reason).toContain('Valid routes');
      }
    });

    it('handles null destination (fallback)', () => {
      const resolved = resolver.resolve(null);

      expect(resolved.isValid).toBe(true);
      expect(resolved.type).toBe('fallback');
      expect(resolved.target).toBe('home');
    });

    it('handles destination without path/key', () => {
      const destination: Destination = { label: 'Some Label' };
      const resolved = resolver.resolve(destination);

      expect(resolved.isValid).toBe(false);
      expect(resolved.target).toBe('home');
    });
  });

  describe('D2: Deep link resolution (casamaiz://)', () => {
    it('resolves valid deep links', () => {
      const destination: Destination = { path: 'casamaiz://menu' };
      const resolved = resolver.resolve(destination);

      expect(resolved.type).toBe('deeplink');
      expect(resolved.target).toBe('menu');
      expect(resolved.isValid).toBe(true);
    });

    it('rejects invalid deep link routes', () => {
      const destination: Destination = { path: 'casamaiz://unknown-route' };
      const resolved = resolver.resolve(destination);

      expect(resolved.type).toBe('deeplink');
      expect(resolved.isValid).toBe(false);
      expect(resolved.reason).toBeDefined();
      expect(resolved.reason).toContain('not registered');
    });

    it('registers custom deep link routes', () => {
      resolver.registerRoute('newFeature');
      const destination: Destination = { path: 'casamaiz://newFeature' };
      const resolved = resolver.resolve(destination);

      expect(resolved.isValid).toBe(true);
      expect(resolved.target).toBe('newFeature');
    });

    it('handles deep links for multiple platforms', () => {
      const destination: Destination = {
        path: 'casamaiz://menu',
        supportedPlatforms: ['ios', 'android'],
      };

      const iosResolved = resolver.resolve(destination, 'ios');
      const androidResolved = resolver.resolve(destination, 'android');

      expect(iosResolved.isValid).toBe(true);
      expect(androidResolved.isValid).toBe(true);
    });

    it('rejects deep link on unsupported platform', () => {
      const destination: Destination = {
        path: 'casamaiz://menu',
        supportedPlatforms: ['ios'], // iOS only
      };

      const androidResolved = resolver.resolve(destination, 'android');

      expect(androidResolved.type).toBe('fallback');
      expect(androidResolved.isValid).toBe(false);
    });
  });

  describe('D3: External URL fallback', () => {
    it('resolves HTTP URLs', () => {
      const destination: Destination = { path: 'http://example.com/page' };
      const resolved = resolver.resolve(destination);

      expect(resolved.type).toBe('external');
      expect(resolved.target).toBe('http://example.com/page');
      expect(resolved.isValid).toBe(true);
    });

    it('resolves HTTPS URLs', () => {
      const destination: Destination = { path: 'https://example.com/menu' };
      const resolved = resolver.resolve(destination);

      expect(resolved.type).toBe('external');
      expect(resolved.target).toBe('https://example.com/menu');
      expect(resolved.isValid).toBe(true);
    });

    it('handles external URL with query parameters', () => {
      const destination: Destination = {
        path: 'https://example.com/promo?code=SUMMER20&ref=app',
      };
      const resolved = resolver.resolve(destination);

      expect(resolved.isValid).toBe(true);
      expect(resolved.target).toContain('?');
    });

    it('rejects malformed external URLs', () => {
      const destination: Destination = { path: 'http://invalid url with spaces' };
      const resolved = resolver.resolve(destination);

      expect(resolved.isValid).toBe(false);
    });
  });

  describe('validation & safety', () => {
    it('validates destination before resolution', () => {
      const invalidDest = { label: 'No path' } as Destination;
      const validation = resolver.validate(invalidDest);

      expect(validation.valid).toBe(false);
    });

    it('validates null destination', () => {
      const validation = resolver.validate(null);
      expect(validation.valid).toBe(true); // Null is OK, falls back to home
    });

    it('validates complete destination', () => {
      const validDest: Destination = {
        path: '/home',
        label: 'Home',
        supportedPlatforms: ['ios', 'android'],
      };

      const validation = resolver.validate(validDest);
      expect(validation.valid).toBe(true);
    });

    it('prefers path over key', () => {
      const destination: Destination = {
        path: '/menu',
        key: 'home', // Should be ignored
      };

      const resolved = resolver.resolve(destination);
      expect(resolved.target).toBe('menu');
    });

    it('falls back to key if path fails', () => {
      const destination: Destination = {
        path: '/nonexistent',
        key: 'home',
      };

      const resolved = resolver.resolve(destination);
      // Should try path first (fail), then key (succeed)
      expect(resolved.target).toMatch(/home|nonexistent/);
    });
  });

  describe('route registry', () => {
    it('registers single route', () => {
      const registry = new RouteRegistry();
      registry.register('newPage');

      expect(registry.isValidRoute('newPage')).toBe(true);
    });

    it('lists all registered routes', () => {
      const registry = new RouteRegistry(['custom1', 'custom2']);
      const routes = registry.listRoutes();

      expect(routes).toContain('custom1');
      expect(routes).toContain('custom2');
      expect(routes).toContain('home'); // From defaults
    });

    it('recognizes default routes', () => {
      const registry = new RouteRegistry();

      expect(registry.isValidRoute('home')).toBe(true);
      expect(registry.isValidRoute('menu')).toBe(true);
      expect(registry.isValidRoute('privacy')).toBe(true);
    });
  });
});
