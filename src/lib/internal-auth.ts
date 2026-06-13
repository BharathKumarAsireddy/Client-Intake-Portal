/**
 * Shared secret check for server-to-server requests (e.g. GHL workflows
 * calling back into this app). Reuses GHL_WEBHOOK_SECRET so there is a
 * single secret to configure on the GHL side.
 */
export function isInternalRequest(request: Request): boolean {
  const secret = process.env.GHL_WEBHOOK_SECRET;
  if (!secret) return false;

  const header =
    request.headers.get("x-webhook-secret") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

  return header === secret;
}
