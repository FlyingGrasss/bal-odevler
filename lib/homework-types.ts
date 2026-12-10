export type HomeworkSubjectValue = "EDEBIYAT" | "MATEMATIK" | "FIZIK" | "KIMYA" | "BIYOLOJI" | "FELSEFE" | "TARIH" | "COGRAFYA" | "DIN_KULTURU";
export type HomeworkWriterKindValue = "TEACHER" | "SMART_BOARD";

export type HomeworkClassView = {
  id: string;
  name: string;
  slug: string;
  isDefault: boolean;
};

export type HomeworkDto = {
  id: string;
  classId: string;
  title: string;
  description: string | null;
  subject: HomeworkSubjectValue;
  dueText: string;
  dueDate: string | null;
  isPast: boolean;
  writer: { id: string; name: string; kind: HomeworkWriterKindValue };
  updatedAt: string;
};

export type AdminHomeworkDto = HomeworkDto & {
  className: string;
  classSlug: string;
};

export type HomeworkWriterView = {
  id: string;
  classId: string;
  className: string;
  classSlug: string;
  name: string;
  kind: HomeworkWriterKindValue;
  fixedSubject: HomeworkSubjectValue | null;
  isActive: boolean;
  lastLoginAt: string | null;
};

export type ClassRepresentativeView = {
  id: string;
  classId: string;
  email: string;
  name: string | null;
};
