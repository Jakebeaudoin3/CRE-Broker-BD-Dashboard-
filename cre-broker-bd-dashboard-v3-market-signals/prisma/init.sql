PRAGMA foreign_keys = OFF;

DROP TABLE IF EXISTS "Activity";
DROP TABLE IF EXISTS "Reminder";
DROP TABLE IF EXISTS "User";
DROP TABLE IF EXISTS "MarketSignal";
DROP TABLE IF EXISTS "Contact";
DROP TABLE IF EXISTS "Lease";
DROP TABLE IF EXISTS "Company";

PRAGMA foreign_keys = ON;

CREATE TABLE "Company" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "industry" TEXT,
  "website" TEXT,
  "notes" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL
);

CREATE UNIQUE INDEX "Company_name_key" ON "Company"("name");

CREATE TABLE "Contact" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "email" TEXT,
  "phone" TEXT,
  "linkedInUrl" TEXT,
  "notes" TEXT,
  "companyId" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "Contact_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "Lease" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "property" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "suite" TEXT,
  "squareFeet" INTEGER NOT NULL,
  "expirationDate" DATETIME NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'cold',
  "notes" TEXT,
  "ownerName" TEXT,
  "source" TEXT NOT NULL DEFAULT 'manual',
  "companyId" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "Lease_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "Lease_status_idx" ON "Lease"("status");
CREATE INDEX "Lease_expirationDate_idx" ON "Lease"("expirationDate");

CREATE TABLE "Activity" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "type" TEXT NOT NULL,
  "subject" TEXT NOT NULL,
  "notes" TEXT,
  "occurredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "companyId" TEXT NOT NULL,
  "contactId" TEXT,
  "leaseId" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "Activity_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "Activity_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "Contact" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "Activity_leaseId_fkey" FOREIGN KEY ("leaseId") REFERENCES "Lease" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "Activity_occurredAt_idx" ON "Activity"("occurredAt");

CREATE TABLE "User" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'broker',
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

CREATE TABLE "Reminder" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "title" TEXT NOT NULL,
  "dueDate" DATETIME NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'open',
  "notes" TEXT,
  "companyId" TEXT,
  "contactId" TEXT,
  "leaseId" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "Reminder_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "Reminder_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "Contact" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "Reminder_leaseId_fkey" FOREIGN KEY ("leaseId") REFERENCES "Lease" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "Reminder_dueDate_idx" ON "Reminder"("dueDate");
CREATE INDEX "Reminder_status_idx" ON "Reminder"("status");

CREATE TABLE "MarketSignal" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "title" TEXT NOT NULL,
  "signalType" TEXT NOT NULL,
  "source" TEXT NOT NULL,
  "sourceUrl" TEXT,
  "summary" TEXT NOT NULL,
  "signalDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "priority" INTEGER NOT NULL DEFAULT 50,
  "status" TEXT NOT NULL DEFAULT 'new',
  "companyId" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "MarketSignal_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "MarketSignal_signalDate_idx" ON "MarketSignal"("signalDate");
CREATE INDEX "MarketSignal_signalType_idx" ON "MarketSignal"("signalType");
CREATE INDEX "MarketSignal_priority_idx" ON "MarketSignal"("priority");
