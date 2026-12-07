import type { NextRequest } from "next/server";
import { ForbiddenError } from "@/lib/errors";

/**
 * Verifies same-origin for cookie-setting / cookie-clearing endpoints when an
 * Origin header is provided by the browser.
 */
export function assertSameOrigin(request: NextRequest): void {
  const origin = request.headers.get("origin");
  if (!origin) {
    return;
  }

  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) {
    return;
  }

  try {
    const parsedOrigin = new URL(origin);
    if (parsedOrigin.host !== host) {
      throw new ForbiddenError("Cross-origin request rejected.");
    }
  } catch (err) {
    if (err instanceof ForbiddenError) throw err;
    throw new ForbiddenError("Invalid request origin.");
  }
}
