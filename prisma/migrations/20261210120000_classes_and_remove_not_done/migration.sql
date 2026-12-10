-- CreateTable
CREATE TABLE "classes" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "classes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "class_representatives" (
    "id" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "class_representatives_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "classes_slug_key" ON "classes"("slug");
CREATE INDEX "classes_isDefault_idx" ON "classes"("isDefault");
CREATE UNIQUE INDEX "class_representatives_classId_email_key" ON "class_representatives"("classId", "email");
CREATE INDEX "class_representatives_email_idx" ON "class_representatives"("email");

-- Seed the current class as the default one and backfill existing data.
INSERT INTO "classes" ("id", "name", "slug", "isDefault", "createdAt", "updatedAt")
VALUES ('cl_11c_default', '11/C', '11-c', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

ALTER TABLE "homework_writers" ADD COLUMN "classId" TEXT;
ALTER TABLE "homework" ADD COLUMN "classId" TEXT;
UPDATE "homework_writers" SET "classId" = 'cl_11c_default' WHERE "classId" IS NULL;
UPDATE "homework" SET "classId" = 'cl_11c_default' WHERE "classId" IS NULL;
ALTER TABLE "homework_writers" ALTER COLUMN "classId" SET NOT NULL;
ALTER TABLE "homework" ALTER COLUMN "classId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "class_representatives" ADD CONSTRAINT "class_representatives_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "homework_writers" ADD CONSTRAINT "homework_writers_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "homework" ADD CONSTRAINT "homework_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- CreateIndex
CREATE INDEX "homework_writers_classId_kind_idx" ON "homework_writers"("classId", "kind");
CREATE INDEX "homework_classId_isPast_dueDate_subject_idx" ON "homework"("classId", "isPast", "dueDate", "subject");

-- DropColumn (content was exported to db-backups/not-done-students-2026-12-10.json)
ALTER TABLE "homework" DROP COLUMN "notDoneStudents";
