import type { Metadata } from "next";
import type { LucideIcon } from "lucide-react";
import { Atom, BookHeart, BookOpen, Brain, Calculator, FlaskConical, Landmark, Leaf } from "lucide-react";
import { grade11Senaryolari, totalQuestionCount, type SenaryoSubject } from "@/lib/senaryolar";
import { appUrl } from "@/lib/utils";

const SUBJECT_ICONS: Record<string, LucideIcon> = {
  biyoloji: Leaf,
  kimya: FlaskConical,
  tarih: Landmark,
  matematik: Calculator,
  felsefe: Brain,
  fizik: Atom,
  "din-kulturu": BookHeart,
  "turk-dili-ve-edebiyati": BookOpen,
};

const pageTitle = "11. Sınıf yazılı senaryoları";
const pageDescription =
  "Bornova Anadolu Lisesi 11. sınıf 1. dönem 1. yazılı sınavlarının senaryoları, kazanımları ve kazanım başına soru sayıları.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: appUrl("/senaryolar") },
  openGraph: {
    title: `${pageTitle} | BAL Ödevler`,
    description: pageDescription,
    url: appUrl("/senaryolar"),
    type: "article",
  },
};

export default function SenaryolarPage() {
  return (
    <div className="container-shell py-10 sm:py-14">
      <header className="max-w-3xl">
        <p className="eyebrow">11. sınıf · 1. dönem</p>
        <h1 className="section-title mt-2 text-4xl sm:text-5xl">Yazılı senaryoları</h1>
        <p className="mt-4 max-w-2xl leading-7 text-muted">
          1. dönem 1. yazılı sınavlarında hangi kazanımlardan kaç soru çıkacağını ders ders görün. Kartlar sınav
          tarihine göre sıralıdır; bir derse gitmek için aşağıdaki bağlantıları kullanabilirsiniz.
        </p>
      </header>

      <section aria-label="Özet" className="mt-7 grid grid-cols-3 gap-3">
        <SummaryCard value={String(grade11Senaryolari.length)} label="ders" />
        <SummaryCard value={String(totalQuestionCount)} label="toplam soru" />
        <SummaryCard value="3–11" label="Kasım 2026" />
      </section>

      <nav aria-label="Derslere git" className="mt-8">
        <p className="mb-3 text-[11px] font-black uppercase tracking-[0.14em] text-muted">Dersler</p>
        <div className="flex flex-wrap gap-2">
          {grade11Senaryolari.map((subject) => {
            const Icon = SUBJECT_ICONS[subject.slug] ?? BookOpen;
            return (
              <a
                key={subject.slug}
                href={`#${subject.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-2 text-xs font-bold text-ink shadow-sm transition hover:border-bal/30 hover:bg-bal-soft hover:text-bal"
              >
                <Icon size={14} aria-hidden="true" />
                {subject.name}
                <span className="rounded-full bg-paper-deep px-1.5 py-0.5 text-[10px] font-black tabular-nums text-muted">
                  {subject.total}
                </span>
              </a>
            );
          })}
        </div>
      </nav>

      <div className="mt-8 space-y-5">
        {grade11Senaryolari.map((subject) => (
          <SubjectCard key={subject.slug} subject={subject} />
        ))}
      </div>

      <aside aria-label="Kaynak bilgisi" className="mt-8 rounded-2xl border border-line bg-white/75 p-4 text-xs leading-5 text-muted sm:p-5">
        <p>
          <strong className="font-black text-ink">Kaynak ve kapsam:</strong> Soru sayıları, 11. sınıf konu soru
          dağılım tablolarındaki “1. Dönem 1. Ortak Yazılı Sınav” sütunlarından; sınav tarihleri ve senaryo numaraları
          BAL Yazılı Takvimi’nden alınmıştır. Yalnızca okulun xlsx tablosu bulunan dersler ve o senaryoda soru çıkan
          kazanımlar listelenmiştir.
        </p>
        <p className="mt-2">Son kontrol: 1 Kasım 2026. Sınavdan önce okulun duyurduğu son sürümü kontrol edin.</p>
      </aside>
    </div>
  );
}

function SummaryCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="paper-card p-4">
      <p className="text-3xl font-black leading-none tabular-nums text-bal">{value}</p>
      <p className="mt-2 text-[10px] font-black uppercase tracking-[0.12em] text-muted">{label}</p>
    </div>
  );
}

function SubjectCard({ subject }: { subject: SenaryoSubject }) {
  const Icon = SUBJECT_ICONS[subject.slug] ?? BookOpen;
  const titleId = `${subject.slug}-title`;

  return (
    <article
      id={subject.slug}
      aria-labelledby={titleId}
      className="paper-card scroll-mt-24 overflow-hidden"
    >
      <div className="border-b border-line p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-bal-soft text-bal">
            <Icon size={20} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id={titleId} className="text-xl font-black tracking-tight sm:text-2xl">
                {subject.name}
              </h2>
              {subject.elective ? (
                <span className="rounded-full border border-line bg-paper px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.1em] text-muted">
                  Seçmeli
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm font-semibold text-muted">
              {subject.date} · {subject.day}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-3xl font-black leading-none tabular-nums text-bal">{subject.total}</p>
            <p className="mt-1 text-[10px] font-black uppercase tracking-[0.12em] text-muted">soru</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-bal px-3 py-1 text-[11px] font-black text-white">
            Senaryo {subject.scenario}
          </span>
          <span className="rounded-full border border-line bg-white px-3 py-1 text-[11px] font-bold text-muted">
            1. dönem 1. yazılı
          </span>
        </div>
      </div>

      <ul className="divide-y divide-line">
        {subject.outcomes.map((outcome) => (
          <li
            key={outcome.code}
            className="grid gap-3 p-5 sm:grid-cols-[minmax(0,1fr)_5.5rem] sm:items-start sm:gap-6 sm:p-6"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-mono text-[11px] font-black text-bal">{outcome.code}</span>
                <span className="text-[11px] font-semibold text-muted">{outcome.unit}</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold leading-6 text-ink">{outcome.description}</p>
              <p className="mt-1 text-xs leading-5 text-muted">{outcome.topic}</p>
            </div>
            <span className="inline-flex items-baseline gap-1 justify-self-start rounded-xl border border-bal/15 bg-bal-soft px-3 py-1.5 text-bal sm:justify-self-end">
              <span className="text-lg font-black tabular-nums">{outcome.count}</span>
              <span className="text-[10px] font-black uppercase tracking-[0.1em]">soru</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-paper px-5 py-3 sm:px-6">
        <p className="text-xs font-semibold text-muted">{subject.outcomes.length} kazanım</p>
        <p className="text-xs font-black text-ink">Toplam {subject.total} soru</p>
      </div>
    </article>
  );
}
