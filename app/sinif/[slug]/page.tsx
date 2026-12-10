import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeworkPublicPage } from "@/components/homework-page";
import { getPublicClasses, getPublicHomework } from "@/lib/homework-data";
import { todayDateOnly } from "@/lib/homework-display";
import { appUrl } from "@/lib/utils";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const classes = await getPublicClasses();
  const currentClass = classes.find((item) => item.slug === slug);
  if (!currentClass) return { title: "Sınıf bulunamadı", robots: { index: false, follow: false } };
  return {
    title: `${currentClass.name} ödevleri`,
    description: `${currentClass.name} sınıfının güncel ödevleri ve teslim tarihleri.`,
    alternates: { canonical: currentClass.isDefault ? appUrl() : appUrl(`/sinif/${currentClass.slug}`) },
  };
}

export default async function ClassHomeworkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const classes = await getPublicClasses();
  const currentClass = classes.find((item) => item.slug === slug);
  if (!currentClass) notFound();

  const homework = await getPublicHomework(currentClass.id);
  const today = todayDateOnly();
  return (
    <div className="container-shell py-10 sm:py-14">
      <HomeworkPublicPage homework={homework} today={today} currentClass={currentClass} classes={classes} />
    </div>
  );
}
