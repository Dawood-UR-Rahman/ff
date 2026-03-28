import { Request, Response, NextFunction } from "express";

// Site code for mobile app and external access
const SITE_CODE = process.env.SITE_CODE || "sddfdfgdfdfgghfgherfh";
const ALLOWED_DOMAIN = process.env.ALLOWED_DOMAIN || "emailgenerator.online";

export interface DomainAuthRequest extends Request {
  isValidDomain?: boolean;
  isValidSiteCode?: boolean;
  accessType?: "domain" | "siteCode";
}

/**
 * Domain-level authentication middleware
 * Allows access from:
 * 1. Same domain (emailgenerator.online)
 * 2. Mobile apps with valid site code in header
 */
export async function domainAuthMiddleware(
  req: DomainAuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  // Allow health check
  if (req.path === "/api/health") {
    next();
    return;
  }

  const origin = req.headers.origin || "";
  const referer = req.headers.referer || "";
  const siteCode = req.headers["x-site-code"] as string;

  // Check 1: Valid domain access
  const isDomainValid = 
    origin.includes(ALLOWED_DOMAIN) || 
    origin.includes("localhost") ||
    origin.includes("127.0.0.1") ||
    referer.includes(ALLOWED_DOMAIN) ||
    referer.includes("localhost") ||
    referer.includes("127.0.0.1");

  // Check 2: Valid site code (for mobile apps)
  const isSiteCodeValid = siteCode === SITE_CODE;

  if (isDomainValid) {
    req.isValidDomain = true;
    req.accessType = "domain";
    next();
    return;
  }

  if (isSiteCodeValid) {
    req.isValidSiteCode = true;
    req.accessType = "siteCode";
    next();
    return;
  }

  // If neither valid domain nor valid site code
  res.status(403).json({
    message: "Forbidden: Access denied. Invalid domain or site code.",
    error: "INVALID_ACCESS_CREDENTIALS",
  });
}

/**
 * Strict domain auth - only allows same domain
 * Used for sensitive operations
 */
export async function strictDomainAuthMiddleware(
  req: DomainAuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const origin = req.headers.origin || "";
  const referer = req.headers.referer || "";

  const isDomainValid = 
    origin.includes(ALLOWED_DOMAIN) || 
    origin.includes("localhost") ||
    origin.includes("127.0.0.1") ||
    referer.includes(ALLOWED_DOMAIN) ||
    referer.includes("localhost") ||
    referer.includes("127.0.0.1");

  if (isDomainValid) {
    req.isValidDomain = true;
    next();
    return;
  }

  res.status(403).json({
    message: "Forbidden: This operation is only available from the main website.",
    error: "STRICT_DOMAIN_REQUIRED",
  });
}

/**
 * Get site code from environment for reference
 */
export function getSiteCode(): string {
  return SITE_CODE;
}

export function getAllowedDomain(): string {
  return ALLOWED_DOMAIN;
}
