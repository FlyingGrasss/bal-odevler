import type { HomeworkSubject } from "@prisma/client";
import { db } from "@/lib/db";
import { isPast, toIstanbulDateOnly } from "@/lib/homework-status";

const MAX_BODY_BYTES = 64 * 1024;

export const homeworkApiSelect = {
  id: true,
  subject: true,
  title: true,
  description: true,
  dueText: true,
  dueDate: true,
  class: { select: { id: true, name: true, slug: true } },
} as const;

export type HomeworkApiRow = {
  id: string;
  subject: HomeworkSubject;
  title: string;
  description: string | null;
  dueText: string;
  dueDate: Date | null;
  class: { id: string; name: string; slug: string };
};

export function serializeHomework(row: HomeworkApiRow, now = new Date()) {
  return {
    id: row.id,
    class: row.class,
    subject: row.subject,
    title: row.title,
    description: row.description,
    dueDate: row.dueDate ? toIstanbulDateOnly(row.dueDate) : null,
    dueText: row.dueText,
    isPast: isPast(row.dueDate, now),
  };
}

export function jsonResponse(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function apiError(status: number, error: string, message: string): Response {
  return jsonResponse({ error, message }, status);
}

export async function readJsonBody(
  request: Request,
): Promise<{ ok: true; data: unknown } | { ok: false; response: Response }> {
  const declaredLength = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return { ok: false, response: apiError(413, "payload_too_large", "İstek gövdesi çok büyük.") };
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return { ok: false, response: apiError(400, "invalid_body", "İstek gövdesi okunamadı.") };
  }
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
    return { ok: false, response: apiError(413, "payload_too_large", "İstek gövdesi çok büyük.") };
  }
  if (!raw.trim()) {
    return { ok: false, response: apiError(400, "invalid_json", "İstek gövdesi JSON olmalıdır.") };
  }
  try {
    return { ok: true, data: JSON.parse(raw) as unknown };
  } catch {
    return { ok: false, response: apiError(400, "invalid_json", "İstek gövdesi geçerli JSON değil.") };
  }
}

export async function findClassForApi(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  return db.class.findFirst({
    where: {
      OR: [{ slug: trimmed }, { slug: trimmed.toLowerCase() }, { id: trimmed }],
    },
    select: { id: true, name: true, slug: true },
  });
}

export async function findWriterForSubject(classId: string, subject: HomeworkSubject) {
  return db.homeworkWriter.findFirst({
    where: {
      classId,
      isActive: true,
      OR: [{ kind: "SMART_BOARD" }, { fixedSubject: subject }],
    },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
}
