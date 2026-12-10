"use server";

import QRCode from "qrcode";
import { revalidatePath, updateTag } from "next/cache";
import { appUrl } from "@/lib/utils";
import { db } from "@/lib/db";
import { getRepresentativeClassIds, requireAdmin } from "@/lib/auth";
import type { ActionResult } from "@/lib/action-result";
import { firstZodError, homeworkInputSchema, homeworkWriterInputSchema, type HomeworkInput, type HomeworkWriterInput } from "@/lib/validation";
import { createHomeworkToken, hashHomeworkToken } from "@/lib/homework-security";
import { clearHomeworkLoginRateLimit, consumeHomeworkLoginAttempt, destroyHomeworkSession, establishHomeworkSession, getHomeworkAuth, getCurrentHomeworkWriter } from "@/lib/homework-auth";
import { dateOnlyToDate } from "@/lib/homework-display";
import type { HomeworkSubjectValue } from "@/lib/homework-types";
import { CACHE_TAGS } from "@/lib/cache-tags";

export type { ActionResult } from "@/lib/action-result";

type CredentialData = {
  writer: {
    id: string;
    name: string;
    kind: "TEACHER" | "SMART_BOARD";
    fixedSubject: HomeworkSubjectValue | null;
    classId: string;
    className: string;
  };
  loginUrl: string;
  qrDataUrl: string;
};

function writerCredential(rawKey: string, writer: CredentialData["writer"]): Promise<CredentialData> {
  const loginUrl = appUrl(`/login?anahtar=${encodeURIComponent(rawKey)}`);
  return QRCode.toDataURL(loginUrl, { margin: 1, width: 320 }).then((qrDataUrl) => ({ writer, loginUrl, qrDataUrl }));
}

function refreshHomework() {
  updateTag(CACHE_TAGS.homework);
  revalidatePath("/", "page");
  revalidatePath("/panel", "page");
  revalidatePath("/login", "page");
  revalidatePath("/admin", "page");
}

async function canManageHomework(homeworkId: string) {
  const auth = await getHomeworkAuth();
  const homework = await db.homework.findUnique({
    where: { id: homeworkId },
    select: {
      id: true,
      classId: true,
      writerId: true,
      writer: { select: { kind: true, fixedSubject: true } },
    },
  });
  if (!homework) return null;
  if (auth.isAdmin) return { auth, homework };
  if (auth.writer && homework.writerId === auth.writer.id) return { auth, homework };
  if (auth.user) {
    const representative = await db.classRepresentative.findFirst({
      where: { classId: homework.classId, email: auth.user.email },
      select: { id: true },
    });
    if (representative) return { auth, homework };
  }
  return null;
}

function teacherSubjectError(writer: { kind: "TEACHER" | "SMART_BOARD"; fixedSubject: HomeworkSubjectValue | null }, subject: HomeworkSubjectValue) {
  return writer.kind === "TEACHER" && writer.fixedSubject !== subject
    ? "Bu yazar yalnızca kendi dersi için ödev paylaşabilir."
    : null;
}

export async function loginHomeworkWriter(rawKey: string): Promise<ActionResult<{ writerId: string }>> {
  const rateLimit = await consumeHomeworkLoginAttempt();
  if (!rateLimit.allowed) return { success: false, error: "Çok fazla deneme yapıldı. Lütfen biraz sonra tekrar deneyin." };
  const key = rawKey.trim();
  if (key.length < 20 || key.length > 200) return { success: false, error: "Giriş anahtarı geçersiz." };
  const writer = await db.homeworkWriter.findFirst({
    where: { keyHash: hashHomeworkToken(key) },
    select: { id: true, isActive: true },
  });
  if (!writer || !writer.isActive) return { success: false, error: "Giriş anahtarı geçersiz." };
  const sessionToken = createHomeworkToken();
  await db.homeworkWriter.update({ where: { id: writer.id }, data: { lastLoginAt: new Date() } });
  await establishHomeworkSession(writer.id, sessionToken);
  await clearHomeworkLoginRateLimit(rateLimit.bucketKey);
  refreshHomework();
  return { success: true, data: { writerId: writer.id } };
}

export async function logoutHomeworkWriter(): Promise<ActionResult> {
  await destroyHomeworkSession();
  revalidatePath("/", "page");
  revalidatePath("/panel", "page");
  return { success: true, data: undefined };
}

export async function createHomework(rawInput: HomeworkInput & { writerId?: string }): Promise<ActionResult<{ homeworkId: string }>> {
  const auth = await getHomeworkAuth();
  if (!auth.writer && !auth.user) return { success: false, error: "Ödev paylaşmak için yazar veya sınıf temsilcisi girişi yapın." };
  const parsed = homeworkInputSchema.safeParse(rawInput);
  if (!parsed.success) return { success: false, error: firstZodError(parsed.error) };

  let allowedClassIds: string[] | null = null;
  if (!auth.isAdmin) {
    if (auth.writer) {
      allowedClassIds = [auth.writer.classId];
    } else if (auth.user) {
      allowedClassIds = await getRepresentativeClassIds(auth.user.email);
      if (!allowedClassIds.length) return { success: false, error: "Bu sınıfta ödev paylaşma yetkiniz yok." };
    }
  }

  let targetWriter: {
    id: string;
    classId: string;
    kind: "TEACHER" | "SMART_BOARD";
    fixedSubject: HomeworkSubjectValue | null;
    isActive: boolean;
  } | null = null;

  if (auth.writer) {
    targetWriter = await db.homeworkWriter.findUnique({
      where: { id: auth.writer.id },
      select: { id: true, classId: true, kind: true, fixedSubject: true, isActive: true },
    });
  } else if (rawInput.writerId) {
    targetWriter = await db.homeworkWriter.findUnique({
      where: { id: rawInput.writerId },
      select: { id: true, classId: true, kind: true, fixedSubject: true, isActive: true },
    });
  } else {
    targetWriter = await db.homeworkWriter.findFirst({
      where: {
        isActive: true,
        ...(allowedClassIds ? { classId: { in: allowedClassIds } } : {}),
      },
      orderBy: { createdAt: "asc" },
      select: { id: true, classId: true, kind: true, fixedSubject: true, isActive: true },
    });
  }

  if (!targetWriter || !targetWriter.isActive) {
    return { success: false, error: "Ödev eklemeden önce bu sınıfta aktif bir yazar hesabı oluşturun." };
  }
  if (allowedClassIds && !allowedClassIds.includes(targetWriter.classId)) {
    return { success: false, error: "Bu sınıfta ödev paylaşma yetkiniz yok." };
  }
  const subjectError = teacherSubjectError(targetWriter, parsed.data.subject);
  if (subjectError) return { success: false, error: subjectError };

  const homework = await db.homework.create({
    data: {
      classId: targetWriter.classId,
      writerId: targetWriter.id,
      subject: parsed.data.subject,
      title: parsed.data.title,
      description: parsed.data.description || null,
      dueText: parsed.data.dueText,
      dueDate: dateOnlyToDate(parsed.data.dueDate),
      isPast: parsed.data.isPast,
    },
    select: { id: true },
  });
  refreshHomework();
  return { success: true, data: { homeworkId: homework.id } };
}

export async function updateHomework(homeworkId: string, rawInput: HomeworkInput & { writerId?: string }): Promise<ActionResult> {
  const managed = await canManageHomework(homeworkId);
  if (!managed) return { success: false, error: "Bu ödevi düzenleme yetkiniz yok." };
  const parsed = homeworkInputSchema.safeParse(rawInput);
  if (!parsed.success) return { success: false, error: firstZodError(parsed.error) };

  const { auth, homework } = managed;
  let targetWriterId = homework.writerId;
  let targetClassId = homework.classId;
  let targetWriterKind = homework.writer.kind;
  let targetWriterSubject = homework.writer.fixedSubject;

  if (rawInput.writerId && rawInput.writerId !== homework.writerId && !auth.writer) {
    const targetWriter = await db.homeworkWriter.findUnique({
      where: { id: rawInput.writerId },
      select: { id: true, classId: true, kind: true, fixedSubject: true, isActive: true },
    });
    if (!targetWriter || !targetWriter.isActive) {
      return { success: false, error: "Seçilen yazar bulunamadı." };
    }
    if (!auth.isAdmin && auth.user) {
      const classIds = await getRepresentativeClassIds(auth.user.email);
      if (!classIds.includes(targetWriter.classId)) {
        return { success: false, error: "Bu sınıfta ödev düzenleme yetkiniz yok." };
      }
    }
    targetWriterId = targetWriter.id;
    targetClassId = targetWriter.classId;
    targetWriterKind = targetWriter.kind;
    targetWriterSubject = targetWriter.fixedSubject;
  }

  const subjectError = teacherSubjectError({ kind: targetWriterKind, fixedSubject: targetWriterSubject }, parsed.data.subject);
  if (subjectError) return { success: false, error: subjectError };

  await db.homework.update({
    where: { id: homeworkId },
    data: {
      classId: targetClassId,
      writerId: targetWriterId,
      subject: parsed.data.subject,
      title: parsed.data.title,
      description: parsed.data.description || null,
      dueText: parsed.data.dueText,
      dueDate: dateOnlyToDate(parsed.data.dueDate),
      isPast: parsed.data.isPast,
    },
  });
  refreshHomework();
  return { success: true, data: undefined };
}

export async function setHomeworkPast(homeworkId: string, isPast: boolean): Promise<ActionResult> {
  const managed = await canManageHomework(homeworkId);
  if (!managed) return { success: false, error: "Bu ödevi düzenleme yetkiniz yok." };
  await db.homework.update({
    where: { id: homeworkId },
    data: { isPast },
  });
  refreshHomework();
  return { success: true, data: undefined };
}

export async function deleteHomework(homeworkId: string): Promise<ActionResult> {
  const managed = await canManageHomework(homeworkId);
  if (!managed) return { success: false, error: "Bu ödevi silme yetkiniz yok." };
  await db.homework.delete({ where: { id: homeworkId } });
  refreshHomework();
  return { success: true, data: undefined };
}

export async function createHomeworkWriter(rawInput: HomeworkWriterInput): Promise<ActionResult<CredentialData>> {
  await requireAdmin();
  const parsed = homeworkWriterInputSchema.safeParse(rawInput);
  if (!parsed.success) return { success: false, error: firstZodError(parsed.error) };
  const classRow = await db.class.findUnique({ where: { id: parsed.data.classId }, select: { id: true, name: true } });
  if (!classRow) return { success: false, error: "Sınıf bulunamadı." };
  const rawKey = createHomeworkToken();
  const writer = await db.homeworkWriter.create({
    data: {
      classId: classRow.id,
      name: parsed.data.name,
      kind: parsed.data.kind,
      fixedSubject: parsed.data.fixedSubject || null,
      keyHash: hashHomeworkToken(rawKey),
    },
    select: { id: true, name: true, kind: true, fixedSubject: true },
  });
  refreshHomework();
  return {
    success: true,
    data: await writerCredential(rawKey, {
      ...writer,
      classId: classRow.id,
      className: classRow.name,
    }),
  };
}

export async function updateHomeworkWriter(writerId: string, rawInput: HomeworkWriterInput): Promise<ActionResult> {
  await requireAdmin();
  const parsed = homeworkWriterInputSchema.safeParse(rawInput);
  if (!parsed.success) return { success: false, error: firstZodError(parsed.error) };
  const existing = await db.homeworkWriter.findUnique({ where: { id: writerId }, select: { classId: true } });
  if (!existing) return { success: false, error: "Yazar bulunamadı." };
  if (existing.classId !== parsed.data.classId) return { success: false, error: "Yazarın sınıfı değiştirilemez." };
  const result = await db.homeworkWriter.updateMany({
    where: { id: writerId },
    data: { name: parsed.data.name, kind: parsed.data.kind, fixedSubject: parsed.data.fixedSubject || null },
  });
  if (!result.count) return { success: false, error: "Yazar bulunamadı." };
  refreshHomework();
  return { success: true, data: undefined };
}

export async function rotateHomeworkWriterKey(writerId: string): Promise<ActionResult<CredentialData>> {
  await requireAdmin();
  const rawKey = createHomeworkToken();
  const writer = await db.homeworkWriter.findUnique({
    where: { id: writerId },
    select: { id: true, name: true, kind: true, fixedSubject: true, class: { select: { id: true, name: true } } },
  });
  if (!writer) return { success: false, error: "Yazar bulunamadı." };
  await db.$transaction([
    db.homeworkWriter.update({ where: { id: writerId }, data: { keyHash: hashHomeworkToken(rawKey) } }),
    db.homeworkWriterSession.deleteMany({ where: { writerId } }),
  ]);
  refreshHomework();
  return {
    success: true,
    data: await writerCredential(rawKey, {
      id: writer.id,
      name: writer.name,
      kind: writer.kind,
      fixedSubject: writer.fixedSubject,
      classId: writer.class.id,
      className: writer.class.name,
    }),
  };
}

export async function setHomeworkWriterActive(writerId: string, isActive: boolean): Promise<ActionResult> {
  await requireAdmin();
  const result = await db.homeworkWriter.updateMany({ where: { id: writerId }, data: { isActive } });
  if (!result.count) return { success: false, error: "Yazar bulunamadı." };
  if (!isActive) await db.homeworkWriterSession.deleteMany({ where: { writerId } });
  refreshHomework();
  return { success: true, data: undefined };
}

export async function deleteHomeworkWriter(writerId: string): Promise<ActionResult> {
  await requireAdmin();
  const result = await db.homeworkWriter.deleteMany({ where: { id: writerId } });
  if (!result.count) return { success: false, error: "Yazar bulunamadı." };
  refreshHomework();
  return { success: true, data: undefined };
}

export async function getLoggedInHomeworkWriter() {
  return getCurrentHomeworkWriter();
}
