export function normalizeDomain(domain: string): string {
  return domain.trim().toLowerCase().replace(/^@+/, "");
}

export function extractEmailDomain(email: string): string | null {
  const trimmed = email.trim().toLowerCase();
  const atIndex = trimmed.lastIndexOf("@");
  if (atIndex <= 0 || atIndex === trimmed.length - 1) {
    return null;
  }
  return trimmed.slice(atIndex + 1);
}

export function parseAllowedDomainsEnv(rawValue: string | undefined): string[] {
  if (!rawValue) return [];
  return Array.from(
    new Set(
      rawValue
        .split(",")
        .map((item) => normalizeDomain(item))
        .filter((item) => item.length > 0)
    )
  );
}

/**
 * Validates whether an email belongs to one of the configured college domains.
 * Fail-closed: returns false when `allowedDomains` is empty so unconfigured
 * environments cannot accept arbitrary public email domains.
 */
export function isEmailDomainAllowed(
  email: string,
  allowedDomains: readonly string[]
): boolean {
  const domain = extractEmailDomain(email);
  if (!domain || allowedDomains.length === 0) {
    return false;
  }
  const normalizedAllowed = allowedDomains.map(normalizeDomain);
  return normalizedAllowed.includes(domain);
}
