import { connection } from "next/server";
import { HomeworkPublicPage } from "@/components/homework-page";
import { getPublicClasses, getPublicHomework } from "@/lib/homework-data";
import { todayDateOnly } from "@/lib/homework-display";
import { appUrl } from "@/lib/utils";

export const metadata = { title: "Okul ödevleri", description: "Bornova Anadolu Lisesi ders ödevleri ve teslim tarihleri.", alternates: { canonical: appUrl() } };

// The default class is the canonical home page. `connection()` keeps the
// calendar's "today" on the request date while homework data stays cached.
export const instant = false;

export default async function HomeworkPage() {
  await connection();
  const classes = await getPublicClasses();
  const currentClass = classes.find((item) => item.isDefault) ?? classes[0];
  if (!currentClass) {
    return <div className="container-shell py-10 sm:py-14"><div className="paper-card p-8 text-center text-sm text-muted">Henüz sınıf oluşturulmadı.</div></div>;
  }
  const homework = await getPublicHomework(currentClass.id);
  const today = todayDateOnly();
  return (
    <div className="container-shell py-10 sm:py-14">
      <HomeworkPublicPage homework={homework} today={today} currentClass={currentClass} classes={classes} />
    </div>
  );
}
