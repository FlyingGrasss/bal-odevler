import type { HomeworkSubject } from "@prisma/client";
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
import { firstZodError, homeworkApiUpdateSchema, toDateOnlyString } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isAuthorizedHomeworkApi(request)) return homeworkApiUnauthorizedResponse();
  const { id } = await params;

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = homeworkApiUpdateSchema.safeParse(body.data);
  if (!parsed.success) return apiError(400, "validation_error", firstZodError(parsed.error));
  const input = parsed.data;

  const existing = await db.homework.findUnique({
    where: { id },
    select: {
      id: true,
      classId: true,
      writerId: true,
      subject: true,
      writer: { select: { classId: true, kind: true, fixedSubject: true } },
    },
  });
  if (!existing) return apiError(404, "not_found", "Ödev bulunamadı.");

  let targetClassId = existing.classId;
  if (input.classSlug !== undefined) {
    const classRow = await findClassForApi(input.classSlug);
    if (!classRow) return apiError(400, "class_not_found", "classSlug mevcut bir sınıfla eşleşmiyor.");
    targetClassId = classRow.id;
  }

  const targetSubject: HomeworkSubject = input.subject ?? existing.subject;
  let targetWriterId = existing.writerId;
  const writerStaysEligible =
    existing.writer.classId === targetClassId &&
    (existing.writer.kind === "SMART_BOARD" || existing.writer.fixedSubject === targetSubject);
  if (!writerStaysEligible) {
    const writer = await findWriterForSubject(targetClassId, targetSubject);
    if (!writer) {
      return apiError(400, "writer_not_found", "Bu sınıfta bu ders için aktif bir yazar hesabı bulunamadı.");
    }
    targetWriterId = writer.id;
  }

  let dueDate: Date | null | undefined;
  if (input.dueDate !== undefined) {
    const dueDateOnly = toDateOnlyString(input.dueDate);
    if (!dueDateOnly) return apiError(400, "invalid_date", "dueDate geçerli bir ISO tarih olmalı.");
    dueDate = dateOnlyToDate(dueDateOnly);
  }

  const updated = await db.homework.updateMany({
    where: { id },
    data: {
      ...(input.classSlug !== undefined ? { classId: targetClassId } : {}),
      ...(targetWriterId !== existing.writerId ? { writerId: targetWriterId } : {}),
      ...(input.subject !== undefined ? { subject: input.subject } : {}),
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description || null } : {}),
      ...(dueDate !== undefined ? { dueDate } : {}),
    },
  });
  if (!updated.count) return apiError(404, "not_found", "Ödev bulunamadı.");
  revalidateHomeworkPages();

  const row = await db.homework.findUnique({ where: { id }, select: homeworkApiSelect });
  if (!row) return apiError(404, "not_found", "Ödev bulunamadı.");
  return jsonResponse({ homework: serializeHomework(row) });
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!isAuthorizedHomeworkApi(request)) return homeworkApiUnauthorizedResponse();
  const { id } = await params;

  const deleted = await db.homework.deleteMany({ where: { id } });
  if (!deleted.count) return apiError(404, "not_found", "Ödev bulunamadı.");
  revalidateHomeworkPages();
  return jsonResponse({ success: true, id });
}
