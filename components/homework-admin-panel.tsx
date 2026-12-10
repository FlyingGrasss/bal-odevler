"use client";

import { CheckSquare, Mail, Pencil, Plus, RefreshCw, ShieldOff, Square, Star, Trash2, UserPlus } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  createHomework,
  createHomeworkWriter,
  deleteHomework,
  deleteHomeworkWriter,
  rotateHomeworkWriterKey,
  setHomeworkPast,
  setHomeworkWriterActive,
  updateHomework,
  updateHomeworkWriter,
} from "@/actions/homework";
import {
  addClassRepresentative,
  createClass,
  removeClassRepresentative,
  setDefaultClass,
} from "@/actions/classes";
import { HOMEWORK_SUBJECT_LABELS, HOMEWORK_SUBJECT_OPTIONS } from "@/lib/constants";
import { formatDateOnly, formatHomeworkDate } from "@/lib/homework-display";
import type {
  AdminHomeworkDto,
  ClassRepresentativeView,
  HomeworkClassView,
  HomeworkSubjectValue,
  HomeworkWriterKindValue,
  HomeworkWriterView,
} from "@/lib/homework-types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog, DialogContent } from "@/components/ui/dialog";
import { HomeworkDueDatePicker } from "@/components/homework-due-date-picker";

type AdminHomeworkWriter = HomeworkWriterView & { createdAt: string };
type Credential = {
  writer: {
    id: string;
    name: string;
    kind: HomeworkWriterKindValue;
    fixedSubject: HomeworkSubjectValue | null;
    classId: string;
    className: string;
  };
  loginUrl: string;
  qrDataUrl: string;
};

export function HomeworkAdminPanel({
  isAdmin,
  classes,
  writers,
  homework,
  representatives,
  today,
}: {
  isAdmin: boolean;
  classes: HomeworkClassView[];
  writers: AdminHomeworkWriter[];
  homework: AdminHomeworkDto[];
  representatives: ClassRepresentativeView[];
  today: string;
}) {
  return (
    <div className="space-y-10">
      {isAdmin ? <ClassManager classes={classes} representatives={representatives} /> : null}
      {isAdmin ? <WriterAccounts writers={writers} classes={classes} /> : null}
      <HomeworkOversight writers={writers} homework={homework} classes={classes} today={today} />
    </div>
  );
}

function ClassManager({ classes, representatives }: { classes: HomeworkClassView[]; representatives: ClassRepresentativeView[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    startTransition(async () => {
      const result = await createClass({
        name: String(data.get("name") || ""),
        slug: String(data.get("slug") || ""),
      });
      if (!result.success) { toast.error(result.error); return; }
      toast.success("Sınıf oluşturuldu.");
      form.reset();
      router.refresh();
    });
  }

  function makeDefault(classId: string) {
    startTransition(async () => {
      const result = await setDefaultClass(classId);
      if (!result.success) { toast.error(result.error); return; }
      toast.success("Varsayılan sınıf güncellendi.");
      router.refresh();
    });
  }

  return (
    <section>
      <div className="mb-4">
        <h2 className="text-xl font-black">Sınıflar</h2>
        <p className="mt-1 text-sm text-muted">Varsayılan sınıf ana sayfada açılır; diğer sınıflar kendi adreslerinden yayınlanır. Her sınıfta en az bir yazar hesabı olmalı; temsilciler bu hesaplardan biriyle ödev paylaşır.</p>
      </div>

      <form onSubmit={submit} className="paper-card mb-4 grid gap-3 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label className="label" htmlFor="new-class-name">Sınıf adı</label>
          <input id="new-class-name" className="field" name="name" placeholder="11/D" required maxLength={40} />
        </div>
        <div>
          <label className="label" htmlFor="new-class-slug">Sınıf adresi</label>
          <input id="new-class-slug" className="field" name="slug" placeholder="11-d" required maxLength={40} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" />
        </div>
        <Button type="submit" disabled={pending}><Plus size={15} /> Sınıf ekle</Button>
      </form>

      <div className="space-y-3">
        {classes.map((klass) => (
          <ClassCard
            key={klass.id}
            klass={klass}
            representatives={representatives.filter((item) => item.classId === klass.id)}
            onMakeDefault={makeDefault}
            defaultPending={pending}
          />
        ))}
      </div>
    </section>
  );
}

function ClassCard({
  klass,
  representatives,
  onMakeDefault,
  defaultPending,
}: {
  klass: HomeworkClassView;
  representatives: ClassRepresentativeView[];
  onMakeDefault: (classId: string) => void;
  defaultPending: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const emailId = `representative-email-${klass.id}`;

  function addRepresentative(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    startTransition(async () => {
      const result = await addClassRepresentative({
        classId: klass.id,
        email: String(data.get("email") || ""),
      });
      if (!result.success) { toast.error(result.error); return; }
      toast.success("Sınıf temsilcisi eklendi.");
      form.reset();
      router.refresh();
    });
  }

  function removeRepresentative(id: string) {
    startTransition(async () => {
      const result = await removeClassRepresentative(id);
      if (!result.success) { toast.error(result.error); return; }
      toast.success("Sınıf temsilcisi kaldırıldı.");
      router.refresh();
    });
  }

  return (
    <article className="paper-card p-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-black">{klass.name}</p>
            {klass.isDefault ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-bal-soft px-2 py-0.5 text-[10px] font-black uppercase text-bal">
                <Star size={11} /> Varsayılan
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-muted">/sinif/{klass.slug}</p>
        </div>
        {!klass.isDefault ? (
          <Button variant="outline" size="sm" onClick={() => onMakeDefault(klass.id)} disabled={defaultPending}>
            <Star size={14} /> Varsayılan yap
          </Button>
        ) : null}
      </div>

      <div className="mt-4 border-t border-line pt-3">
        <p className="label">Sınıf temsilcileri</p>
        {representatives.length ? (
          <ul className="space-y-1.5">
            {representatives.map((representative) => (
              <li key={representative.id} className="flex items-center justify-between gap-2 rounded-xl bg-paper px-3 py-2 text-xs">
                <span className="inline-flex min-w-0 items-center gap-2">
                  <Mail size={13} aria-hidden="true" className="shrink-0 text-bal" />
                  <span className="truncate font-bold">{representative.email}</span>
                </span>
                <Button variant="ghost" size="icon" aria-label={`${representative.email} temsilcisini kaldır`} onClick={() => removeRepresentative(representative.id)} disabled={pending}>
                  <Trash2 size={14} />
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-muted">Henüz temsilci yok.</p>
        )}
        <form onSubmit={addRepresentative} className="mt-2 flex flex-col gap-2 sm:flex-row">
          <label htmlFor={emailId} className="sr-only">Temsilci e-postası</label>
          <input id={emailId} className="field" name="email" type="email" placeholder="BAL ID e-postası" required maxLength={200} />
          <Button type="submit" size="sm" disabled={pending}><UserPlus size={14} /> Temsilci ekle</Button>
        </form>
      </div>
    </article>
  );
}

function WriterAccounts({ writers, classes }: { writers: AdminHomeworkWriter[]; classes: HomeworkClassView[] }) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const [editWriter, setEditWriter] = useState<AdminHomeworkWriter | null>(null);
  const [credential, setCredential] = useState<Credential | null>(null);
  const [rotateWriter, setRotateWriter] = useState<AdminHomeworkWriter | null>(null);
  const [revokeWriter, setRevokeWriter] = useState<AdminHomeworkWriter | null>(null);
  const [deleteWriter, setDeleteWriter] = useState<AdminHomeworkWriter | null>(null);
  const [pending, startTransition] = useTransition();

  function removeWriter() {
    if (!deleteWriter) return;
    startTransition(async () => {
      const result = await deleteHomeworkWriter(deleteWriter.id);
      if (!result.success) { toast.error(result.error); return; }
      toast.success("Yazar ve ödevleri silindi.");
      setDeleteWriter(null);
      router.refresh();
    });
  }

  function rotateKey() {
    if (!rotateWriter) return;
    startTransition(async () => {
      const result = await rotateHomeworkWriterKey(rotateWriter.id);
      if (!result.success) { toast.error(result.error); return; }
      setRotateWriter(null);
      setCredential(result.data);
      router.refresh();
    });
  }

  function revoke() {
    if (!revokeWriter) return;
    startTransition(async () => {
      const result = await setHomeworkWriterActive(revokeWriter.id, false);
      if (!result.success) { toast.error(result.error); return; }
      toast.success("Yazar erişimi askıya alındı.");
      setRevokeWriter(null);
      router.refresh();
    });
  }

  function reactivate(writer: AdminHomeworkWriter) {
    startTransition(async () => {
      const result = await setHomeworkWriterActive(writer.id, true);
      if (!result.success) { toast.error(result.error); return; }
      toast.success("Yazar yeniden etkinleştirildi.");
      router.refresh();
    });
  }

  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">Ödev yazarları</h2>
          <p className="mt-1 text-sm text-muted">QR anahtarları yalnızca oluşturma veya yenileme anında gösterilir.</p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)} disabled={!classes.length}><Plus size={15} /> Yazar ekle</Button>
      </div>

      <div className="space-y-3">
        {writers.length ? writers.map((writer) => (
          <article key={writer.id} className="paper-card flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-black">{writer.name}</p>
              <p className="mt-1 text-xs text-muted">
                {writer.className} · {writer.kind === "TEACHER" ? `Öğretmen · ${HOMEWORK_SUBJECT_LABELS[writer.fixedSubject!]}` : "Akıllı tahta · tüm dersler"}
              </p>
              <p className="mt-1 text-xs text-muted">{writer.lastLoginAt ? `Son giriş: ${formatHomeworkDate(writer.lastLoginAt)}` : "Henüz giriş yapmadı"}</p>
              <p className={`mt-1 text-xs font-bold ${writer.isActive ? "text-green-700" : "text-red-700"}`}>{writer.isActive ? "Etkin" : "Askıya alındı"}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditWriter(writer)}><Pencil size={14} /> Düzenle</Button>
              {writer.isActive ? (
                <Button variant="outline" size="sm" onClick={() => setRevokeWriter(writer)}><ShieldOff size={14} /> Askıya al</Button>
              ) : (
                <Button variant="outline" size="sm" onClick={() => reactivate(writer)}><RefreshCw size={14} /> Yeniden etkinleştir</Button>
              )}
              <Button variant="outline" size="sm" onClick={() => setRotateWriter(writer)}><RefreshCw size={14} /> Anahtarı yenile</Button>
              <Button variant="danger" size="sm" onClick={() => setDeleteWriter(writer)}><Trash2 size={14} /> Sil</Button>
            </div>
          </article>
        )) : <div className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">Henüz ödev yazarı yok.</div>}
      </div>

      <WriterForm open={createOpen} classes={classes} onOpenChange={setCreateOpen} onCreated={(value) => { setCreateOpen(false); setCredential(value); router.refresh(); }} />
      <WriterForm writer={editWriter} classes={classes} open={Boolean(editWriter)} onOpenChange={(open) => !open && setEditWriter(null)} onUpdated={() => { setEditWriter(null); router.refresh(); }} />
      <CredentialDialog credential={credential} onOpenChange={(open) => !open && setCredential(null)} />
      <ConfirmDialog open={Boolean(revokeWriter)} onOpenChange={(open) => !open && setRevokeWriter(null)} title="Yazarı askıya al" description="Aktif oturumlar sonlandırılacak ve giriş anahtarı yeniden etkinleştirilene kadar çalışmayacak." confirmLabel="Askıya Al" pending={pending} onConfirm={revoke} danger={false} />
      <ConfirmDialog open={Boolean(rotateWriter)} onOpenChange={(open) => !open && setRotateWriter(null)} title="Giriş anahtarını yenile" description="Eski QR kodu ve giriş anahtarı hemen geçersiz olacak." confirmLabel="Anahtarı Yenile" pending={pending} onConfirm={rotateKey} danger={false} />
      <ConfirmDialog open={Boolean(deleteWriter)} onOpenChange={(open) => !open && setDeleteWriter(null)} title="Yazarı sil" description="Yazarın tüm ödevleri ve aktif oturumları kalıcı olarak kaldırılacak." confirmLabel="Yazarı Sil" pending={pending} onConfirm={removeWriter} />
    </section>
  );
}

function WriterForm({
  writer = null,
  classes,
  open,
  onOpenChange,
  onCreated,
  onUpdated,
}: {
  writer?: AdminHomeworkWriter | null;
  classes: HomeworkClassView[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (credential: Credential) => void;
  onUpdated?: () => void;
}) {
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const kind = String(data.get("kind") || "TEACHER") as HomeworkWriterKindValue;
    const input = {
      classId: String(data.get("classId") || ""),
      name: String(data.get("name") || ""),
      kind,
      fixedSubject: kind === "TEACHER" ? String(data.get("fixedSubject") || "") as HomeworkSubjectValue : null,
    };
    startTransition(async () => {
      if (writer) {
        const result = await updateHomeworkWriter(writer.id, input);
        if (!result.success) { toast.error(result.error); return; }
        toast.success("Yazar güncellendi.");
        onUpdated?.();
        return;
      }
      const result = await createHomeworkWriter(input);
      if (!result.success) { toast.error(result.error); return; }
      toast.success("Yazar oluşturuldu.");
      onCreated?.(result.data);
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={writer ? "Yazarı düzenle" : "Yeni ödev yazarı"} description="Yazar anahtarı yalnızca oluşturulduktan sonra gösterilir.">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Sınıf</label>
            {writer ? (
              <input className="field bg-paper-deep" value={writer.className} readOnly />
            ) : (
              <select className="field" name="classId" required defaultValue={classes[0]?.id ?? ""}>
                {classes.map((klass) => <option key={klass.id} value={klass.id}>{klass.name}</option>)}
              </select>
            )}
            {writer ? <input type="hidden" name="classId" value={writer.classId} /> : null}
          </div>
          <div><label className="label">Yazar adı</label><input className="field" name="name" defaultValue={writer?.name || ""} required minLength={2} maxLength={80} /></div>
          <div>
            <label className="label">Yazar türü</label>
            <select className="field" name="kind" defaultValue={writer?.kind || "TEACHER"}>
              <option value="TEACHER">Öğretmen</option>
              <option value="SMART_BOARD">Akıllı tahta</option>
            </select>
          </div>
          <div>
            <label className="label">Sabit ders</label>
            <select className="field" name="fixedSubject" defaultValue={writer?.fixedSubject || "EDEBIYAT"}>
              <option value="">Akıllı tahta için ders seçilmez</option>
              {HOMEWORK_SUBJECT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </div>
          <Button className="w-full" type="submit" disabled={pending}>Kaydet</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CredentialDialog({ credential, onOpenChange }: { credential: Credential | null; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={Boolean(credential)} onOpenChange={onOpenChange}>
      <DialogContent title="Yazar giriş kartı" description="Bu QR kodu ve bağlantıyı şimdi kaydedin. Pencere kapatılınca tekrar gösterilmez.">
        {credential ? (
          <div className="space-y-4">
            <p className="text-sm font-bold text-muted">{credential.writer.className} · {credential.writer.name}</p>
            <div className="flex justify-center rounded-2xl bg-white p-4"><Image src={credential.qrDataUrl} alt="Ödev yazarı giriş QR kodu" width={320} height={320} unoptimized className="size-64" /></div>
            <div>
              <p className="label">Giriş bağlantısı</p>
              <a className="block break-all rounded-xl border border-line bg-paper-deep p-3 text-sm text-bal underline" href={credential.loginUrl}>{credential.loginUrl}</a>
            </div>
            <p className="text-xs leading-5 text-muted">Bağlantı ve QR kodu kapattıktan sonra güvenlik nedeniyle yeniden gösterilemez. Gerekirse anahtarı yenileyin.</p>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function HomeworkOversight({
  writers,
  homework,
  classes,
  today,
}: {
  writers: AdminHomeworkWriter[];
  homework: AdminHomeworkDto[];
  classes: HomeworkClassView[];
  today: string;
}) {
  const router = useRouter();
  const [showPast, setShowPast] = useState(false);
  const [classFilter, setClassFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [editItem, setEditItem] = useState<AdminHomeworkDto | null>(null);
  const [deleteItem, setDeleteItem] = useState<AdminHomeworkDto | null>(null);
  const [pending, startTransition] = useTransition();

  const classItems = useMemo(
    () => (classFilter === "all" ? homework : homework.filter((item) => item.classId === classFilter)),
    [homework, classFilter],
  );
  const activeHomework = useMemo(() => classItems.filter((item) => !item.isPast), [classItems]);
  const pastHomework = useMemo(
    () => classItems.filter((item) => item.isPast).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [classItems],
  );
  const displayedItems = showPast ? pastHomework : activeHomework;
  const firstClassId = classFilter === "all" ? classes[0]?.id : classFilter;

  function togglePast(item: AdminHomeworkDto) {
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

  return (
    <section>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-black">Ödev denetimi</h2>
          <p className="mt-1 text-sm text-muted">Sınıf ödevlerini düzenleyin, geçmişe taşıyın veya yeni ödev ekleyin.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {classes.length > 1 ? (
            <select className="field max-w-44" value={classFilter} onChange={(event) => setClassFilter(event.target.value)} aria-label="Sınıf filtresi">
              <option value="all">Tüm sınıflar</option>
              {classes.map((klass) => <option key={klass.id} value={klass.id}>{klass.name}</option>)}
            </select>
          ) : null}
          <Button size="sm" onClick={() => setCreateOpen(true)} disabled={!writers.length}><Plus size={15} /> Yeni ödev ekle</Button>
          <div className="flex rounded-xl border border-line bg-paper-deep p-1 text-xs font-black">
            <button type="button" onClick={() => setShowPast(false)} className={`rounded-lg px-3.5 py-1.5 transition ${!showPast ? "bg-white text-bal shadow-sm" : "text-muted hover:text-ink"}`}>Güncel ({activeHomework.length})</button>
            <button type="button" onClick={() => setShowPast(true)} className={`rounded-lg px-3.5 py-1.5 transition ${showPast ? "bg-white text-bal shadow-sm" : "text-muted hover:text-ink"}`}>Geçmiş ({pastHomework.length})</button>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {displayedItems.length ? displayedItems.map((item) => (
          <article key={item.id} className="paper-card flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-bal-soft px-2.5 py-1 text-[10px] font-black uppercase text-bal">{HOMEWORK_SUBJECT_LABELS[item.subject]}</span>
                <span className="rounded-full border border-line bg-white px-2 py-0.5 text-[10px] font-bold text-muted">{item.className}</span>
                <span className="text-xs font-bold text-muted">Teslim: {item.dueDate ? `${formatDateOnly(item.dueDate)}${item.dueText ? ` · ${item.dueText}` : ""}` : item.dueText || "belirtilmedi"}</span>
                {item.isPast ? <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[10px] font-bold text-stone-700">Geçmiş</span> : null}
              </div>
              <h3 className="mt-2 font-black">{item.title}</h3>
              <p className="mt-1 text-xs text-muted">{item.writer.name}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => togglePast(item)} disabled={pending} className={item.isPast ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100" : ""}>
                {item.isPast ? <CheckSquare size={14} /> : <Square size={14} />}
                {item.isPast ? "Geçmişte" : "Geçmişe at"}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setEditItem(item)}><Pencil size={14} /> Düzenle</Button>
              <Button variant="danger" size="sm" onClick={() => setDeleteItem(item)}><Trash2 size={14} /> Sil</Button>
            </div>
          </article>
        )) : (
          <div className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">
            {showPast ? "Henüz geçmiş ödev yok." : "Henüz güncel ödev yok."}
          </div>
        )}
      </div>

      <AdminCreateHomeworkDialog key={createOpen ? "open" : "closed"} writers={writers} classes={classes} today={today} initialClassId={firstClassId} open={createOpen} onOpenChange={setCreateOpen} onSaved={() => { setCreateOpen(false); router.refresh(); }} />
      <AdminHomeworkEditDialog key={editItem?.id ?? "closed"} writers={writers} item={editItem} today={today} onClose={() => setEditItem(null)} onSaved={() => { setEditItem(null); router.refresh(); }} />
      <ConfirmDialog open={Boolean(deleteItem)} onOpenChange={(open) => !open && setDeleteItem(null)} title="Ödevi sil" description="Bu ödev ve bağlı açıklaması kalıcı olarak kaldırılacak." confirmLabel="Ödevi Sil" pending={pending} onConfirm={remove} />
    </section>
  );
}

function AdminCreateHomeworkDialog({
  writers,
  classes,
  today,
  initialClassId,
  open,
  onOpenChange,
  onSaved,
}: {
  writers: AdminHomeworkWriter[];
  classes: HomeworkClassView[];
  today: string;
  initialClassId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [classId, setClassId] = useState(initialClassId ?? classes[0]?.id ?? "");
  const writersForClass = useMemo(() => writers.filter((writer) => writer.classId === classId), [writers, classId]);
  const selectedClass = classes.find((klass) => klass.id === classId);
  const initialWriter = writersForClass[0];
  const [writerId, setWriterId] = useState(initialWriter?.id ?? "");
  const [subject, setSubject] = useState<HomeworkSubjectValue>(
    initialWriter?.kind === "TEACHER" && initialWriter.fixedSubject ? initialWriter.fixedSubject : "MATEMATIK",
  );

  function changeClass(nextClassId: string) {
    setClassId(nextClassId);
    const nextWriter = writers.find((writer) => writer.classId === nextClassId);
    setWriterId(nextWriter?.id ?? "");
    setSubject(nextWriter?.kind === "TEACHER" && nextWriter.fixedSubject ? nextWriter.fixedSubject : "MATEMATIK");
  }

  function changeWriter(nextWriterId: string) {
    setWriterId(nextWriterId);
    const nextWriter = writers.find((writer) => writer.id === nextWriterId);
    if (nextWriter?.kind === "TEACHER" && nextWriter.fixedSubject) setSubject(nextWriter.fixedSubject);
  }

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
      writerId,
    };
    startTransition(async () => {
      const result = await createHomework(input);
      if (!result.success) { toast.error(result.error); return; }
      toast.success("Ödev oluşturuldu.");
      onOpenChange(false);
      onSaved();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Yeni ödev ekle" description="Sınıfı, yazarı ve teslim gününü seçin.">
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label">Başlık</label><input className="field" name="title" required minLength={2} maxLength={120} /></div>
          <div>
            <label className="label">Sınıf</label>
            <select className="field" value={classId} onChange={(event) => changeClass(event.target.value)} required>
              {classes.map((klass) => <option key={klass.id} value={klass.id}>{klass.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Yazar / Paylaşan</label>
            <select className="field" value={writerId} onChange={(event) => changeWriter(event.target.value)} required disabled={!writersForClass.length}>
              {writersForClass.map((writer) => (
                <option key={writer.id} value={writer.id}>
                  {writer.name} ({writer.kind === "TEACHER" ? HOMEWORK_SUBJECT_LABELS[writer.fixedSubject!] : "Akıllı Tahta"})
                </option>
              ))}
            </select>
            {!writersForClass.length ? <p className="mt-1 text-xs font-bold text-red-700">Bu sınıfta yazar yok; önce bir yazar ekleyin.</p> : null}
          </div>
          <div>
            <label className="label">Ders</label>
            <select className="field" value={subject} onChange={(event) => setSubject(event.target.value as HomeworkSubjectValue)}>
              {HOMEWORK_SUBJECT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </div>
          <div><label className="label">Teslim notu <span className="font-normal text-muted">(isteğe bağlı)</span></label><input className="field" name="dueText" placeholder="Örn. derste kontrol edilecek" maxLength={160} /></div>
          <div>
            <label className="label">Teslim günü <span className="font-normal text-muted">(isteğe bağlı)</span></label>
            <HomeworkDueDatePicker subject={subject} classSlug={selectedClass?.slug ?? ""} className={selectedClass?.name ?? ""} name="dueDate" today={today} />
          </div>
          <div><label className="label">Açıklama <span className="font-normal text-muted">(isteğe bağlı)</span></label><textarea className="field min-h-24" name="description" maxLength={2000} /></div>
          <div>
            <label className="inline-flex items-center gap-2 text-sm font-bold text-ink">
              <input type="checkbox" name="isPast" className="size-4 rounded border-line text-bal focus:ring-bal" />
              Geçmiş ödev olarak işaretle
            </label>
          </div>
          <Button type="submit" className="w-full" disabled={pending || !writerId}>Ödevi Yayınla</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AdminHomeworkEditDialog({
  writers,
  item,
  today,
  onClose,
  onSaved,
}: {
  writers: AdminHomeworkWriter[];
  item: AdminHomeworkDto | null;
  today: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [subject, setSubject] = useState<HomeworkSubjectValue>(item?.subject || "EDEBIYAT");
  const [writerId, setWriterId] = useState(item?.writer.id || "");
  const selectedWriter = writers.find((writer) => writer.id === writerId);

  function changeWriter(nextWriterId: string) {
    setWriterId(nextWriterId);
    const nextWriter = writers.find((writer) => writer.id === nextWriterId);
    if (nextWriter?.kind === "TEACHER" && nextWriter.fixedSubject) setSubject(nextWriter.fixedSubject);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!item) return;
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await updateHomework(item.id, {
        title: String(data.get("title") || ""),
        description: String(data.get("description") || ""),
        subject,
        dueText: String(data.get("dueText") || ""),
        dueDate: String(data.get("dueDate") || ""),
        isPast: data.get("isPast") === "on",
        writerId,
      });
      if (!result.success) { toast.error(result.error); return; }
      toast.success("Ödev güncellendi.");
      onSaved();
    });
  }

  return (
    <Dialog open={Boolean(item)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent title="Ödevi düzenle" description="Ödev bilgilerini ve atanan yazarı güncelleyin.">
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label">Başlık</label><input className="field" name="title" defaultValue={item?.title || ""} required minLength={2} maxLength={120} /></div>
          <div>
            <label className="label">Sınıf</label>
            <input className="field bg-paper-deep" value={selectedWriter?.className ?? item?.className ?? ""} readOnly />
          </div>
          <div>
            <label className="label">Yazar / Paylaşan</label>
            <select className="field" value={writerId} onChange={(event) => changeWriter(event.target.value)} required>
              {writers.map((writer) => (
                <option key={writer.id} value={writer.id}>
                  {writer.name} · {writer.className} ({writer.kind === "TEACHER" ? HOMEWORK_SUBJECT_LABELS[writer.fixedSubject!] : "Akıllı Tahta"})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Ders</label>
            <select className="field" value={subject} onChange={(event) => setSubject(event.target.value as HomeworkSubjectValue)}>
              {HOMEWORK_SUBJECT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </div>
          <div><label className="label">Teslim notu <span className="font-normal text-muted">(isteğe bağlı)</span></label><input className="field" name="dueText" defaultValue={item?.dueText || ""} maxLength={160} /></div>
          <div>
            <label className="label">Teslim günü <span className="font-normal text-muted">(isteğe bağlı)</span></label>
            <HomeworkDueDatePicker subject={subject} classSlug={selectedWriter?.classSlug ?? item?.classSlug ?? ""} className={selectedWriter?.className ?? item?.className ?? ""} name="dueDate" defaultValue={item?.dueDate || ""} today={today} />
          </div>
          <div><label className="label">Açıklama <span className="font-normal text-muted">(isteğe bağlı)</span></label><textarea className="field min-h-24" name="description" defaultValue={item?.description || ""} maxLength={2000} /></div>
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
  );
}
