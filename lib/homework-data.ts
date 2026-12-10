import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { requireAdminAccess } from "@/lib/auth";
import { getCurrentHomeworkWriter, type HomeworkWriterDto } from "@/lib/homework-auth";
import { formatHomeworkDate } from "@/lib/homework-display";
import type {
  AdminHomeworkDto,
  ClassRepresentativeView,
  HomeworkClassView,
  HomeworkDto,
} from "@/lib/homework-types";

const classSelect = {
  id: true,
  name: true,
  slug: true,
  isDefault: true,
} as const;

function toDateOnly(value: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(value);
}

function sortHomeworkByDueDate<T extends { dueDate: string | null; isPast?: boolean; updatedAt: string }>(items: T[]) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
  return items.sort((left, right) => {
    const leftPast = Boolean(left.isPast || (left.dueDate && left.dueDate < today));
    const rightPast = Boolean(right.isPast || (right.dueDate && right.dueDate < today));
    if (leftPast !== rightPast) return leftPast ? 1 : -1;
    if (leftPast && rightPast) return (right.dueDate || "").localeCompare(left.dueDate || "") || right.updatedAt.localeCompare(left.updatedAt);
    if (left.dueDate === null && right.dueDate !== null) return 1;
    if (left.dueDate !== null && right.dueDate === null) return -1;
    return (left.dueDate || "").localeCompare(right.dueDate || "") || right.updatedAt.localeCompare(left.updatedAt);
  });
}

export async function getPublicClasses(): Promise<HomeworkClassView[]> {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.classes);
  return db.class.findMany({
    select: classSelect,
    orderBy: [{ isDefault: "desc" }, { name: "asc" }],
  });
}

export async function getDefaultClass(): Promise<HomeworkClassView | null> {
  const classes = await getPublicClasses();
  return classes.find((item) => item.isDefault) ?? classes[0] ?? null;
}

export async function getPublicHomework(classId: string) {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.homework);
  const homework = await db.homework.findMany({
    where: { classId },
    include: { writer: { select: { id: true, name: true, kind: true } } },
    orderBy: [{ dueDate: "asc" }, { updatedAt: "desc" }],
  });
  const mapped = homework.map((item): HomeworkDto => ({
    id: item.id,
    classId: item.classId,
    title: item.title,
    description: item.description,
    subject: item.subject,
    dueText: item.dueText,
    dueDate: item.dueDate ? toDateOnly(item.dueDate) : null,
    isPast: item.isPast,
    writer: item.writer,
    updatedAt: item.updatedAt.toISOString(),
  }));
  return sortHomeworkByDueDate(mapped);
}

export async function getHomeworkWriterPageData() {
  const writer = await getCurrentHomeworkWriter();
  const homework = writer ? await getPublicHomework(writer.classId) : [];
  return { homework, writer };
}

export async function getHomeworkAdminData() {
  const access = await requireAdminAccess();
  const classWhere = access.isAdmin ? {} : { id: { in: access.classIds } };
  const homeworkWhere = access.isAdmin ? {} : { classId: { in: access.classIds } };
  const writerWhere = access.isAdmin ? {} : { classId: { in: access.classIds } };

  const [classes, writers, homework, representatives] = await Promise.all([
    db.class.findMany({
      where: classWhere,
      select: classSelect,
      orderBy: [{ isDefault: "desc" }, { name: "asc" }],
    }),
    db.homeworkWriter.findMany({
      where: writerWhere,
      select: {
        id: true,
        name: true,
        kind: true,
        fixedSubject: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        class: { select: { id: true, name: true, slug: true } },
      },
      orderBy: [{ createdAt: "desc" }],
    }),
    db.homework.findMany({
      where: homeworkWhere,
      include: {
        writer: { select: { id: true, name: true, kind: true } },
        class: { select: { id: true, name: true, slug: true } },
      },
      orderBy: [{ updatedAt: "desc" }],
      take: 200,
    }),
    db.classRepresentative.findMany({
      where: access.isAdmin ? {} : { classId: { in: access.classIds } },
      select: { id: true, classId: true, email: true, name: true },
      orderBy: [{ classId: "asc" }, { email: "asc" }],
    }),
  ]);

  return {
    isAdmin: access.isAdmin,
    classIds: access.classIds,
    classes,
    writers: writers.map((writer) => ({
      id: writer.id,
      classId: writer.class.id,
      className: writer.class.name,
      classSlug: writer.class.slug,
      name: writer.name,
      kind: writer.kind,
      fixedSubject: writer.fixedSubject,
      isActive: writer.isActive,
      lastLoginAt: writer.lastLoginAt?.toISOString() ?? null,
      createdAt: writer.createdAt.toISOString(),
    })),
    homework: homework.map((item): AdminHomeworkDto => ({
      id: item.id,
      classId: item.classId,
      className: item.class.name,
      classSlug: item.class.slug,
      title: item.title,
      description: item.description,
      subject: item.subject,
      dueText: item.dueText,
      dueDate: item.dueDate ? toDateOnly(item.dueDate) : null,
      isPast: item.isPast,
      writer: item.writer,
      updatedAt: item.updatedAt.toISOString(),
    })),
    representatives: representatives as ClassRepresentativeView[],
  };
}

export type HomeworkPageWriter = HomeworkWriterDto;

export { formatHomeworkDate };
