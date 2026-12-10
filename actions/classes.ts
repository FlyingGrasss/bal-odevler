"use server";

import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import type { ActionResult } from "@/lib/action-result";
import {
  classInputSchema,
  classRepresentativeInputSchema,
  firstZodError,
  type ClassInput,
  type ClassRepresentativeInput,
} from "@/lib/validation";
import { CACHE_TAGS } from "@/lib/cache-tags";
import type { ClassRepresentativeView, HomeworkClassView } from "@/lib/homework-types";

function refreshClasses() {
  updateTag(CACHE_TAGS.classes);
  revalidatePath("/", "page");
  revalidatePath("/admin", "page");
}

export async function createClass(rawInput: ClassInput): Promise<ActionResult<HomeworkClassView>> {
  await requireAdmin();
  const parsed = classInputSchema.safeParse(rawInput);
  if (!parsed.success) return { success: false, error: firstZodError(parsed.error) };

  const existing = await db.class.findUnique({ where: { slug: parsed.data.slug }, select: { id: true } });
  if (existing) return { success: false, error: "Bu sınıf adresi zaten kullanılıyor." };

  const created = await db.class.create({
    data: { name: parsed.data.name, slug: parsed.data.slug, isDefault: false },
    select: { id: true, name: true, slug: true, isDefault: true },
  });
  refreshClasses();
  return { success: true, data: created };
}

export async function setDefaultClass(classId: string): Promise<ActionResult> {
  await requireAdmin();
  const existing = await db.class.findUnique({ where: { id: classId }, select: { id: true } });
  if (!existing) return { success: false, error: "Sınıf bulunamadı." };

  await db.$transaction([
    db.class.updateMany({ where: { isDefault: true }, data: { isDefault: false } }),
    db.class.update({ where: { id: classId }, data: { isDefault: true } }),
  ]);
  refreshClasses();
  return { success: true, data: undefined };
}

export async function addClassRepresentative(rawInput: ClassRepresentativeInput): Promise<ActionResult<ClassRepresentativeView>> {
  await requireAdmin();
  const parsed = classRepresentativeInputSchema.safeParse(rawInput);
  if (!parsed.success) return { success: false, error: firstZodError(parsed.error) };

  const classRow = await db.class.findUnique({ where: { id: parsed.data.classId }, select: { id: true } });
  if (!classRow) return { success: false, error: "Sınıf bulunamadı." };

  const email = parsed.data.email.toLowerCase();
  const representative = await db.classRepresentative.upsert({
    where: { classId_email: { classId: parsed.data.classId, email } },
    create: { classId: parsed.data.classId, email },
    update: {},
    select: { id: true, classId: true, email: true, name: true },
  });
  revalidatePath("/admin", "page");
  return { success: true, data: representative };
}

export async function removeClassRepresentative(representativeId: string): Promise<ActionResult> {
  await requireAdmin();
  const result = await db.classRepresentative.deleteMany({ where: { id: representativeId } });
  if (!result.count) return { success: false, error: "Temsilci bulunamadı." };
  revalidatePath("/admin", "page");
  return { success: true, data: undefined };
}
