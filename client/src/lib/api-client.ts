/**
 * API client utility for handling authenticated requests
 * Supports both web (domain-based) and mobile (site-code based) access
 */

export interface ApiRequestOptions extends RequestInit {
  headers?: Record<string, string>;
}

const SITE_CODE = "sddfdfgdfdfgghfgherfh";

/**
 * Make an API request with proper authentication headers
 * Automatically includes the site code for mobile apps if needed
 */
export async function apiRequest(
  url: string,
  options: ApiRequestOptions = {}
): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // For mobile apps or external access, include the site code
  // The site code can also be provided via x-site-code header if needed
  if (typeof window === "undefined" || (window as any).isNativeApp) {
    headers["x-site-code"] = SITE_CODE;
  }

  return fetch(url, {
    ...options,
    headers,
  });
}

/**
 * Make an authenticated API request with token
 */
export async function authenticatedApiRequest(
  url: string,
  token: string,
  options: ApiRequestOptions = {}
): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`,
    ...options.headers,
  };

  // Always include site code for additional security layer
  if (typeof window === "undefined" || (window as any).isNativeApp) {
    headers["x-site-code"] = SITE_CODE;
  }

  return fetch(url, {
    ...options,
    headers,
  });
}

/**
 * Utility to set global site code
 * Useful for mobile app initialization
 */
export function setSiteCode(code: string): void {
  (globalThis as any).SITE_CODE = code;
}

export function getSiteCode(): string {
  return SITE_CODE;
}
