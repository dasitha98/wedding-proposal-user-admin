/**
 * Reads a JWT's `exp` claim on the client, only to decide whether to refresh on page load
 * (see authSlice.hydrate). Never used for authorization: only the backend verifies signatures.
 */
export function isJwtExpired(token: string): boolean {
  const [, payload] = token.split('.');
  if (!payload) return true;

  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '='))) as { exp?: number };
    return !exp || exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}
