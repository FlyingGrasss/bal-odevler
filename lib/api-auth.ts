import { createHash, timingSafeEqual } from "node:crypto";

const BEARER_PATTERN = /^Bearer[ \t]+(\S+)$/i;

function bearerToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const match = BEARER_PATTERN.exec(header.trim());
  return match ? match[1] : null;
}

/**
 * Validates `Authorization: Bearer <HOMEWORK_API_TOKEN>`. Both values are
 * hashed before `timingSafeEqual` so the comparison is constant-time and the
 * equal-length requirement never leaks the configured token's length.
 */
export function isAuthorizedHomeworkApi(request: Request): boolean {
  const expected = process.env.HOMEWORK_API_TOKEN;
  if (!expected || !expected.trim()) return false;
  const provided = bearerToken(request);
  if (!provided) return false;
  const providedDigest = createHash("sha256").update(provided, "utf8").digest();
  const expectedDigest = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(providedDigest, expectedDigest);
}

export function homeworkApiUnauthorizedResponse(): Response {
  return Response.json(
    { error: "unauthorized", message: "Geçerli bir Authorization: Bearer token gerekli." },
    {
      status: 401,
      headers: {
        "Cache-Control": "no-store",
        "WWW-Authenticate": "Bearer",
      },
    },
  );
}
