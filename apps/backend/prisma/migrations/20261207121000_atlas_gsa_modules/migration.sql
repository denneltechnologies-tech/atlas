-- AlterTable contacts: make companyId optional and add category, organization, notes
ALTER TABLE "contacts" DROP CONSTRAINT IF EXISTS "contacts_companyId_fkey";
ALTER TABLE "contacts" ALTER COLUMN "companyId" DROP NOT NULL;
ALTER TABLE "contacts" ADD COLUMN IF NOT EXISTS "organization" TEXT;
ALTER TABLE "contacts" ADD COLUMN IF NOT EXISTS "category" TEXT NOT NULL DEFAULT 'GENERAL';
ALTER TABLE "contacts" ADD COLUMN IF NOT EXISTS "notes" TEXT;
ALTER TABLE "contacts" ADD CONSTRAINT "contacts_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "contacts_category_idx" ON "contacts"("category");
CREATE INDEX IF NOT EXISTS "contacts_email_idx" ON "contacts"("email");
CREATE INDEX IF NOT EXISTS "contacts_phone_idx" ON "contacts"("phone");

-- CreateEnum ExpenditureStatus
DO $$ BEGIN
  CREATE TYPE "ExpenditureStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'DISBURSED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- CreateTable expenditure_requests
CREATE TABLE IF NOT EXISTS "expenditure_requests" (
    "id" TEXT NOT NULL,
    "referenceCode" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'OPERATIONS',
    "department" TEXT,
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'GHS',
    "status" "ExpenditureStatus" NOT NULL DEFAULT 'PENDING',
    "receiptUrl" TEXT,
    "receiptFileName" TEXT,
    "requestedById" TEXT,
    "requestedByName" TEXT,
    "approvedById" TEXT,
    "approvedByName" TEXT,
    "approvedAt" TIMESTAMP(3),
    "rejectionReason" TEXT,
    "transactionDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "expenditure_requests_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "expenditure_requests_referenceCode_key" ON "expenditure_requests"("referenceCode");
CREATE INDEX IF NOT EXISTS "expenditure_requests_status_idx" ON "expenditure_requests"("status");
CREATE INDEX IF NOT EXISTS "expenditure_requests_category_idx" ON "expenditure_requests"("category");
CREATE INDEX IF NOT EXISTS "expenditure_requests_department_idx" ON "expenditure_requests"("department");
CREATE INDEX IF NOT EXISTS "expenditure_requests_transactionDate_idx" ON "expenditure_requests"("transactionDate");

-- CreateTable company_policies
CREATE TABLE IF NOT EXISTS "company_policies" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'GENERAL',
    "version" TEXT NOT NULL DEFAULT '1.0',
    "description" TEXT,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "mimeType" TEXT,
    "fileSize" INTEGER,
    "effectiveDate" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "uploadedById" TEXT,
    "uploadedByName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "company_policies_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "company_policies_category_idx" ON "company_policies"("category");
CREATE INDEX IF NOT EXISTS "company_policies_isActive_idx" ON "company_policies"("isActive");
