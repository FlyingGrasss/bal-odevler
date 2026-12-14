import { db } from "@/lib/db";
import { homeworkApiUnauthorizedResponse, isAuthorizedHomeworkApi } from "@/lib/api-auth";
import {
  apiError,
  findClassForApi,
  findWriterForSubject,
  homeworkApiSelect,
  jsonResponse,
  readJsonBody,
  serializeHomework,
} from "@/lib/homework-api";
import { revalidateHomeworkPages } from "@/lib/homework-cache";
import { dateOnlyToDate } from "@/lib/homework-display";
import { firstZodError, homeworkApiCreateSchema, toDateOnlyString } from "@/lib/validation";

function parseQueryDate(
  value: string | null,
  field: "from" | "to",
): { ok: true; value: string | null } | { ok: false; response: Response } {
  if (value === null || !value.trim()) return { ok: true, value: null };
  const dateOnly = toDateOnlyString(value);
  if (!dateOnly) {
    return {
      ok: false,
      response: apiError(400, "invalid_date", `${field} geçerli bir ISO tarih olmalı (YYYY-MM-DD).`),
    };
  }
  return { ok: true, value: dateOnly };
}

export async function GET(request: Request) {
  if (!isAuthorizedHomeworkApi(request)) return homeworkApiUnauthorizedResponse();

  const url = new URL(request.url);
  const classParam = url.searchParams.get("class")?.trim() || null;
  const from = parseQueryDate(url.searchParams.get("from"), "from");
  if (!from.ok) return from.response;
  const to = parseQueryDate(url.searchParams.get("to"), "to");
  if (!to.ok) return to.response;
  if (from.value && to.value && from.value > to.value) {
    return apiError(400, "invalid_range", "from değeri to değerinden sonra olamaz.");
  }

  let classId: string | undefined;
  if (classParam) {
    const classRow = await findClassForApi(classParam);
    if (!classRow) return apiError(404, "class_not_found", "class parametresi mevcut bir sınıfla eşleşmiyor.");
    classId = classRow.id;
  }

  const dueDateFilter: { gte?: Date; lte?: Date } = {};
  if (from.value) {
    const fromDate = dateOnlyToDate(from.value);
    if (fromDate) dueDateFilter.gte = fromDate;
  }
  if (to.value) {
    const toDate = dateOnlyToDate(to.value);
    if (toDate) dueDateFilter.lte = toDate;
  }

  const rows = await db.homework.findMany({
    where: {
      ...(classId ? { classId } : {}),
      ...(dueDateFilter.gte || dueDateFilter.lte ? { dueDate: dueDateFilter } : {}),
    },
    select: homeworkApiSelect,
    orderBy: [{ dueDate: { sort: "asc", nulls: "last" } }, { updatedAt: "desc" }],
  });
  const now = new Date();
  return jsonResponse({ homework: rows.map((row) => serializeHomework(row, now)) });
}

export async function POST(request: Request) {
  if (!isAuthorizedHomeworkApi(request)) return homeworkApiUnauthorizedResponse();

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = homeworkApiCreateSchema.safeParse(body.data);
  if (!parsed.success) return apiError(400, "validation_error", firstZodError(parsed.error));
  const input = parsed.data;

  const dueDateOnly = toDateOnlyString(input.dueDate);
  if (!dueDateOnly) return apiError(400, "invalid_date", "dueDate geçerli bir ISO tarih olmalı.");

  const classRow = await findClassForApi(input.classSlug);
  if (!classRow) return apiError(400, "class_not_found", "classSlug mevcut bir sınıfla eşleşmiyor.");

  const writer = await findWriterForSubject(classRow.id, input.subject);
  if (!writer) {
    return apiError(400, "writer_not_found", "Bu sınıfta bu ders için aktif bir yazar hesabı bulunamadı.");
  }

  const created = await db.homework.create({
    data: {
      classId: classRow.id,
      writerId: writer.id,
      subject: input.subject,
      title: input.title,
      description: input.description || null,
      dueText: "",
      dueDate: dateOnlyToDate(dueDateOnly),
    },
    select: homeworkApiSelect,
  });
  revalidateHomeworkPages();
  return jsonResponse({ homework: serializeHomework(created) }, 201);
}
