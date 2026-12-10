"use client";

import { Atom, BookHeart, BookOpen, Brain, CalendarDays, Calculator, FlaskConical, Globe2, Landmark, Leaf, Pencil, Plus, Trash2, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { createHomework, deleteHomework, logoutHomeworkWriter, setHomeworkPast, updateHomework } from "@/actions/homework";
import { HOMEWORK_SUBJECT_LABELS, HOMEWORK_SUBJECT_OPTIONS } from "@/lib/constants";
import { formatDateOnly, formatLongDateOnly, getHomeworkDateStatus } from "@/lib/homework-display";
import type { HomeworkClassView, HomeworkDto, HomeworkSubjectValue, HomeworkWriterView } from "@/lib/homework-types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog, DialogContent } from "@/components/ui/dialog";
import { HomeworkCalendar } from "@/components/homework-calendar";
import { HomeworkDueDatePicker } from "@/components/homework-due-date-picker";

const SUBJECT_ICONS: Record<HomeworkSubjectValue, LucideIcon> = {
  EDEBIYAT: BookOpen,
  MATEMATIK: Calculator,
  FIZIK: Atom,
  KIMYA: FlaskConical,
  BIYOLOJI: Leaf,
  FELSEFE: Brain,
  TARIH: Landmark,
  COGRAFYA: Globe2,
  DIN_KULTURU: BookHeart,
};

function ClassSwitcher({ classes, currentClass }: { classes: HomeworkClassView[]; currentClass: HomeworkClassView }) {
  if (classes.length <= 1) return null;
  return (
    <nav aria-label="Sınıf seçimi" className="flex flex-wrap gap-1.5">
      {classes.map((item) => {
        const active = item.id === currentClass.id;
        return (
          <Link
            key={item.id}
            href={item.isDefault ? "/" : `/sinif/${item.slug}`}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-black transition ${active ? "border-bal bg-bal text-white" : "border-line bg-white text-muted hover:border-bal/35 hover:text-ink"}`}
          >
            <Users size={13} aria-hidden="true" />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}

export function HomeworkPublicPage({ homework, today, currentClass, classes }: { homework: HomeworkDto[]; today: string; currentClass: HomeworkClassView; classes: HomeworkClassView[] }) {
  const [showPast, setShowPast] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const activeHomework = useMemo(
    () => homework.filter((item) => !item.isPast),
    [homework]
  );

  const pastHomework = useMemo(
    () => homework.filter((item) => item.isPast).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [homework]
  );

  const sourceItems = showPast ? pastHomework : activeHomework;
  const visibleItems = selectedDate
    ? sourceItems.filter((item) => item.dueDate === selectedDate)
    : sourceItems;
  const sectionTitle = selectedDate
    ? `${formatLongDateOnly(selectedDate)} ödevleri`
    : showPast
      ? "Geçmiş ödevler"
      : "Güncel ödevler";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <ClassSwitcher classes={classes} currentClass={currentClass} />
          <h1 className="section-title mt-2 text-4xl">{currentClass.name} için Ödevler</h1>
          <p className="mt-2 text-muted">
            {showPast
              ? "Geçmiş ödev arşivi (son güncellenenler üstte)."
              : "Derslere göre güncel ödevleri ve teslim tarihlerini burada bulabilirsiniz."}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="flex rounded-xl border border-line bg-paper-deep p-1 text-xs font-black">
            <button
              type="button"
              onClick={() => {
                setShowPast(false);
                setSelectedDate(null);
              }}
              className={`rounded-lg px-4 py-2 transition ${!showPast ? "bg-white text-bal shadow-sm" : "text-muted hover:text-ink"}`}
            >
              Güncel ({activeHomework.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setShowPast(true);
                setSelectedDate(null);
              }}
              className={`rounded-lg px-4 py-2 transition ${showPast ? "bg-white text-bal shadow-sm" : "text-muted hover:text-ink"}`}
            >
              Geçmiş ({pastHomework.length})
            </button>
          </div>
        </div>
      </div>

      <HomeworkCalendar
        homework={sourceItems}
        today={today}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
      />

      <section aria-labelledby="odev-listesi-baslik" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="odev-listesi-baslik" className="text-2xl font-black tracking-tight">{sectionTitle}</h2>
            <p className="mt-1 text-sm text-muted">
              {selectedDate
                ? "Takvimde seçtiğin günün ödevleri."
                : showPast
                  ? "Tamamlanmış ve geçmiş ödev arşivi."
                  : "Derslere göre güncel ödevler."}
            </p>
          </div>
          {selectedDate ? (
            <Button variant="outline" size="sm" onClick={() => setSelectedDate(null)}>
              Tüm ödevleri göster
            </Button>
          ) : null}
        </div>
        <div id="odev-listesi" className="grid gap-4">
          {visibleItems.length ? (
            visibleItems.map((item) => (
              <HomeworkCard key={item.id} item={item} />
            ))
          ) : (
            <div className="paper-card p-8 text-center text-sm text-muted">
              {selectedDate
                ? "Bu gün için ödev yok."
                : showPast
                  ? "Henüz geçmiş ödev yok."
                  : "Henüz güncel ödev yok."}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export function HomeworkWriterDashboard({ writer, homework, today }: { writer: HomeworkWriterView; homework: HomeworkDto[]; today: string }) {
  const router = useRouter();
  const [editItem, setEditItem] = useState<HomeworkDto | null>(null);
  const [deleteItem, setDeleteItem] = useState<HomeworkDto | null>(null);
  const [pending, startTransition] = useTransition();
  const currentHomework = useMemo(() => homework.filter((item) => !item.isPast && (!item.dueDate || item.dueDate >= today)).sort((left, right) => (left.dueDate || "9999-12-31").localeCompare(right.dueDate || "9999-12-31")), [homework, today]);
  const pastHomework = useMemo(() => homework.filter((item) => item.isPast || (item.dueDate && item.dueDate < today)).sort((left, right) => (right.dueDate || "").localeCompare(left.dueDate || "") || right.updatedAt.localeCompare(left.updatedAt)), [homework, today]);

  function togglePast(item: HomeworkDto) {
    startTransition(async () => {
      const nextState = !item.isPast;
      const result = await setHomeworkPast(item.id, nextState);
      if (!result.success) { toast.error(result.error); return; }
      toast.success(nextState ? "Ödev geçmişe taşındı." : "Ödev güncele taşındı.");
      router.refresh();
    });
  }

  function remove() {
    if (!deleteItem) return;
    startTransition(async () => {
      const result = await deleteHomework(deleteItem.id);
      if (!result.success) { toast.error(result.error); return; }
      toast.success("Ödev silindi.");
      setDeleteItem(null);
      router.refresh();
    });
  }

  function logout() {
    startTransition(async () => {
      const result = await logoutHomeworkWriter();
      if (!result.success) { toast.error(result.error); return; }
      router.push("/");
      router.refresh();
    });
  }

  const subjectLabel = writer.kind === "TEACHER" ? HOMEWORK_SUBJECT_LABELS[writer.fixedSubject!] : "Tüm dersler";

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-bal p-6 text-white shadow-[0_22px_55px_rgb(162_26_42/22%)] sm:p-9">
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full border-[22px] border-white/10" />
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">Ödev paneli</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Merhaba, {writer.name}</h1>
            <p className="mt-3 text-sm font-bold text-white/70">{writer.className} · {subjectLabel} · {homework.length} paylaşım</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <HomeworkEditorDialog key="new" writer={writer} today={today} onSaved={() => router.refresh()} />
            <Button variant="outline" size="sm" onClick={logout} disabled={pending} className="border-white/25 bg-white/10 text-white hover:border-white/40 hover:bg-white/15">Çıkış</Button>
          </div>
        </div>
      </section>

      <HomeworkSection title="Güncel ödevler" description="Teslim tarihi en yakın olanlar üstte." items={currentHomework} onEdit={setEditItem} onDelete={setDeleteItem} onTogglePast={togglePast} empty="Güncel ödev yok." />
      <HomeworkSection title="Geçmiş ödevler" description="Daha önce paylaştığın ödevler." items={pastHomework} onEdit={setEditItem} onDelete={setDeleteItem} onTogglePast={togglePast} empty="Henüz geçmiş ödev yok." />

      <HomeworkEditorDialog key={editItem?.id ?? "closed"} showTrigger={false} writer={writer} item={editItem} today={today} open={Boolean(editItem)} onOpenChange={(open) => !open && setEditItem(null)} onSaved={() => { setEditItem(null); router.refresh(); }} />
      <ConfirmDialog open={Boolean(deleteItem)} onOpenChange={(open) => !open && setDeleteItem(null)} title="Ödevi sil" description="Bu ödev herkese açık listeden kalıcı olarak kaldırılacak." confirmLabel="Ödevi Sil" pending={pending} onConfirm={remove} />
    </div>
  );
}

function HomeworkSection({ title, description, items, onEdit, onDelete, onTogglePast, empty }: { title: string; description: string; items: HomeworkDto[]; onEdit: (item: HomeworkDto) => void; onDelete: (item: HomeworkDto) => void; onTogglePast?: (item: HomeworkDto) => void; empty: string }) {
  return <section><div className="mb-4"><h2 className="text-2xl font-black tracking-tight">{title}</h2><p className="mt-1 text-sm text-muted">{description}</p></div><div className="grid gap-4">{items.length ? items.map((item) => <HomeworkCard key={item.id} item={item} manage onEdit={() => onEdit(item)} onDelete={() => onDelete(item)} onTogglePast={onTogglePast} />) : <div className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">{empty}</div>}</div></section>;
}

function homeworkDueLabel(item: HomeworkDto) {
  if (item.dueDate) {
    return item.dueText ? `${formatDateOnly(item.dueDate)} · ${item.dueText}` : formatDateOnly(item.dueDate);
  }
  return item.dueText || "Tarih belirtilmedi";
}

function HomeworkCard({ item, manage = false, onEdit, onDelete, onTogglePast }: { item: HomeworkDto; manage?: boolean; onEdit?: () => void; onDelete?: () => void; onTogglePast?: (item: HomeworkDto) => void }) {
  const dateStatus = manage ? getHomeworkDateStatus(item.dueDate, item.isPast) : null;
  const statusLabel = dateStatus === "overdue" ? "Süresi geçti" : dateStatus === "today" ? "Bugün" : "Yaklaşıyor";
  const statusClass = dateStatus === "overdue" ? "bg-red-100 text-red-800" : dateStatus === "today" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800";
  const SubjectIcon = SUBJECT_ICONS[item.subject];

  return (
    <article className="paper-card flex w-full max-w-full flex-col p-5 transition-shadow hover:shadow-[0_16px_35px_rgb(16_24_40/10%)]">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-bal-soft text-bal"><SubjectIcon size={21} /></span>
          <div className="min-w-0">
            <p className="break-words text-xl font-black leading-tight text-bal">{HOMEWORK_SUBJECT_LABELS[item.subject]}</p>
          </div>
        </div>
        {manage ? (
          <div className="flex flex-wrap items-center gap-1">
            {onTogglePast ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onTogglePast(item)}
                className={`text-xs ${item.isPast ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100" : ""}`}
              >
                {item.isPast ? "Geçmişte" : "Geçmişe at"}
              </Button>
            ) : null}
            <Button variant="ghost" size="icon" aria-label="Ödevi düzenle" onClick={onEdit}><Pencil size={15} /></Button>
            <Button variant="ghost" size="icon" aria-label="Ödevi sil" onClick={onDelete}><Trash2 size={15} /></Button>
          </div>
        ) : null}
      </div>
      <h2 className="mt-5 break-words text-lg font-black leading-snug">{item.title}</h2>
      {item.description ? <p className="mt-3 whitespace-pre-wrap break-words text-base leading-7 text-muted">{item.description}</p> : null}
      <div className="mt-auto flex min-w-0 flex-wrap items-center gap-3 pt-6 text-base">
        {item.isPast ? (
          <span className="inline-flex rounded-full bg-stone-200 px-2.5 py-1 text-[10px] font-black uppercase text-stone-700">Geçmiş</span>
        ) : manage && dateStatus ? (
          <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${statusClass}`}>{statusLabel}</span>
        ) : null}
        <span className="inline-flex min-w-0 items-center gap-2 font-black text-bal"><CalendarDays size={18} aria-hidden="true" className="shrink-0" />{homeworkDueLabel(item)}</span>
      </div>
      {!manage ? <p className="mt-2 min-w-0 break-words text-base text-muted">- {item.writer.name}</p> : null}
    </article>
  );
}

function HomeworkEditorDialog({ writer, item = null, today, open: controlledOpen, onOpenChange, onSaved, showTrigger = true }: { writer: HomeworkWriterView; item?: HomeworkDto | null; today: string; open?: boolean; onOpenChange?: (open: boolean) => void; onSaved: () => void; showTrigger?: boolean }) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [subject, setSubject] = useState<HomeworkSubjectValue>(item?.subject || writer.fixedSubject || "EDEBIYAT");
  const [pending, startTransition] = useTransition();
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const input = {
      title: String(data.get("title") || ""),
      description: String(data.get("description") || ""),
      subject,
      dueText: String(data.get("dueText") || ""),
      dueDate: String(data.get("dueDate") || ""),
      isPast: data.get("isPast") === "on",
    };
    startTransition(async () => {
      const result = item ? await updateHomework(item.id, input) : await createHomework(input);
      if (!result.success) { toast.error(result.error); return; }
      toast.success(item ? "Ödev güncellendi." : "Ödev yayınlandı.");
      setOpen(false);
      onSaved();
    });
  }
  return (
    <>
      {showTrigger ? <Button size="lg" className="bg-white text-bal hover:bg-white/90" onClick={() => setOpen(true)}><Plus size={18} /> Yeni Ödev Ekle</Button> : null}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title={item ? "Ödevi düzenle" : "Yeni ödev ekle"} description="Başlık, ders ve teslim bilgisini girin.">
          <form onSubmit={submit} className="space-y-4">
            <div><label className="label">Başlık</label><input className="field" name="title" defaultValue={item?.title || ""} required minLength={2} maxLength={120} /></div>
            <div>
              <label className="label">Ders</label>
              {writer.kind === "TEACHER" ? (
                <input className="field bg-paper-deep" value={HOMEWORK_SUBJECT_LABELS[writer.fixedSubject!]} readOnly />
              ) : (
                <select className="field" name="subject" value={subject} onChange={(event) => setSubject(event.target.value as HomeworkSubjectValue)}>
                  {HOMEWORK_SUBJECT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              )}
            </div>
            <div><label className="label">Teslim notu <span className="font-normal text-muted">(isteğe bağlı)</span></label><input className="field" name="dueText" placeholder="Örn. derste kontrol edilecek" defaultValue={item?.dueText || ""} maxLength={160} /></div>
            <div>
              <label className="label">Teslim günü <span className="font-normal text-muted">(isteğe bağlı)</span></label>
              <HomeworkDueDatePicker subject={subject} classSlug={writer.classSlug} className={writer.className} name="dueDate" defaultValue={item?.dueDate || ""} today={today} />
            </div>
            <div><label className="label">Açıklama <span className="font-normal text-muted">(isteğe bağlı)</span></label><textarea className="field min-h-28" name="description" defaultValue={item?.description || ""} maxLength={2000} /></div>
            <div>
              <label className="inline-flex items-center gap-2 text-sm font-bold text-ink">
                <input type="checkbox" name="isPast" defaultChecked={item?.isPast || false} className="size-4 rounded border-line text-bal focus:ring-bal" />
                Geçmiş ödev olarak işaretle
              </label>
            </div>
            <Button type="submit" className="w-full" disabled={pending}>Kaydet</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
