/**
 * MediaURLResolver
 * 
 * Resolves media URLs from CMS content (images, videos).
 * Handles absolute, relative, and malformed paths.
 * 
 * Risk E2: Malformed media URL not handled
 * Risk E1: Media unavailable but doesn't crash (fallback to placeholder)
 */

/**
 * Media URL source (from CMS)
 */
export interface MediaSource {
  url?: string;
  filename?: string;
  altText?: string;
  size?: { width: number; height: number };
}

/**
 * Resolved media URL with metadata
 */
export interface ResolvedMedia {
  url: string;
  isValid: boolean;
  isExternal: boolean;
  altText: string;
  size?: { width: number; height: number } | undefined;
  reason?: string | undefined;
}

/**
 * MediaURLResolver
 * Safely resolves and validates media URLs
 */
export class MediaURLResolver {
  private baseUrl: string;
  private placeholderUrl: string;
  private mediaApiPath: string = '/api/media/file/';

  constructor(
    baseUrl: string = 'https://payload-cms-poc-seven.vercel.app',
    placeholderUrl: string = 'https://via.placeholder.com/300?text=Image+Unavailable'
  ) {
    this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
    this.placeholderUrl = placeholderUrl;
  }

  /**
   * Resolve media URL from CMS source
   * Risk E2: Handle malformed URLs gracefully
   */
  resolve(source: MediaSource | null | undefined): ResolvedMedia {
    // Null/undefined source → placeholder
    if (!source) {
      return {
        url: this.placeholderUrl,
        isValid: false,
        isExternal: true,
        altText: 'Image unavailable',
        reason: 'No media source provided',
      };
    }

    // Try URL first
    if (source.url) {
      const resolved = this.resolveUrl(source.url);
      return {
        ...resolved,
        altText: source.altText || 'Image',
        size: source.size,
      };
    }

    // Try filename second
    if (source.filename) {
      const resolved = this.resolveFilename(source.filename);
      return {
        ...resolved,
        altText: source.altText || source.filename,
        size: source.size,
      };
    }

    // Fallback to placeholder
    return {
      url: this.placeholderUrl,
      isValid: false,
      isExternal: true,
      altText: source.altText || 'Image unavailable',
      reason: 'No URL or filename provided',
    };
  }

  /**
   * Resolve URL string
   * Risk E2: Validate and normalize
   */
  private resolveUrl(url: string): { url: string; isValid: boolean; isExternal: boolean; reason?: string } {
    if (!url || typeof url !== 'string') {
      return {
        url: this.placeholderUrl,
        isValid: false,
        isExternal: true,
        reason: 'URL is not a string',
      };
    }

    // Trim whitespace
    const trimmed = url.trim();

    // Absolute URL (http/https)
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      // Validate URL format
      try {
        const parsed = new URL(trimmed);
        return {
          url: parsed.href,
          isValid: true,
          isExternal: true,
        };
      } catch {
        return {
          url: this.placeholderUrl,
          isValid: false,
          isExternal: true,
          reason: `Malformed absolute URL: ${trimmed}`,
        };
      }
    }

    // Relative path with leading slash
    if (trimmed.startsWith('/')) {
      return {
        url: `${this.baseUrl}${trimmed}`,
        isValid: true,
        isExternal: false,
      };
    }

    // Relative path without slash (filename)
    return this.resolveFilename(trimmed);
  }

  /**
   * Resolve filename to media API path
   * Risk E2: URL-encode special characters
   */
  private resolveFilename(filename: string): { url: string; isValid: boolean; isExternal: boolean; reason?: string } {
    if (!filename || typeof filename !== 'string') {
      return {
        url: this.placeholderUrl,
        isValid: false,
        isExternal: true,
        reason: 'Filename is not a string',
      };
    }

    const trimmed = filename.trim();

    // Reject empty or very long filenames
    if (!trimmed || trimmed.length > 500) {
      return {
        url: this.placeholderUrl,
        isValid: false,
        isExternal: true,
        reason: `Invalid filename length: ${trimmed.length}`,
      };
    }

    // URL-encode the filename
    try {
      const encoded = encodeURIComponent(trimmed);
      return {
        url: `${this.baseUrl}${this.mediaApiPath}${encoded}`,
        isValid: true,
        isExternal: false,
      };
    } catch (err) {
      return {
        url: this.placeholderUrl,
        isValid: false,
        isExternal: true,
        reason: `Failed to encode filename: ${err}`,
      };
    }
  }

  /**
   * Validate media URL without resolving
   */
  validate(url: string | undefined): { valid: boolean; reason?: string } {
    if (!url) {
      return { valid: false, reason: 'URL is empty' };
    }

    if (url.length > 2048) {
      return { valid: false, reason: 'URL exceeds max length (2048)' };
    }

    // Check for obviously malformed patterns
    if (url.includes('\n') || url.includes('\r')) {
      return { valid: false, reason: 'URL contains line breaks' };
    }

    return { valid: true };
  }

  /**
   * Set new base URL
   */
  setBaseUrl(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  /**
   * Set placeholder URL
   */
  setPlaceholder(placeholderUrl: string) {
    this.placeholderUrl = placeholderUrl;
  }
}

/**
 * Global resolver singleton
 */
export const mediaResolver = new MediaURLResolver();

export default MediaURLResolver;
