import { cookies } from "next/headers";
import { connection } from "next/server";
import { HomeworkPublicPage } from "@/components/homework-page";
import { COMPLETED_HOMEWORK_COOKIE } from "@/lib/constants";
import { parseCompletedIds } from "@/lib/homework-completed";
import { getPublicClasses, getPublicHomework } from "@/lib/homework-data";
import { todayDateOnly } from "@/lib/homework-display";
import { appUrl } from "@/lib/utils";

export const metadata = { title: "Okul ödevleri", description: "Bornova Anadolu Lisesi ders ödevleri ve teslim tarihleri.", alternates: { canonical: appUrl() } };

// The default class is the canonical home page. `connection()` keeps the
// calendar's "today" on the request date; the completion cookie is read here
// so cards arrive in their final shape, while homework data stays cached.
export const instant = false;

export default async function HomeworkPage() {
  await connection();
  const [cookieStore, classes] = await Promise.all([cookies(), getPublicClasses()]);
  const currentClass = classes.find((item) => item.isDefault) ?? classes[0];
  if (!currentClass) {
    return <div className="container-shell py-10 sm:py-14"><div className="paper-card p-8 text-center text-sm text-muted">Henüz sınıf oluşturulmadı.</div></div>;
  }
  const homework = await getPublicHomework(currentClass.id);
  const completedIds = parseCompletedIds(cookieStore.get(COMPLETED_HOMEWORK_COOKIE)?.value);
  const today = todayDateOnly();
  return (
    <div className="container-shell py-10 sm:py-14">
      <HomeworkPublicPage homework={homework} initialCompletedIds={completedIds} today={today} currentClass={currentClass} classes={classes} />
    </div>
  );
}
