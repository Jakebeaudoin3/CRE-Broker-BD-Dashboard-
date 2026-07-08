"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PipelineStatus } from "@/lib/scoring";

type ActivityType = "call" | "email" | "meeting" | "note";

function asString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function optionalString(formData: FormData, key: string) {
  const value = asString(formData, key);
  return value.length ? value : null;
}

function parseDateInput(value: string) {
  if (!value) return new Date();
  const parsed = new Date(value.includes("T") ? value : `${value}T12:00:00`);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

function parseNumber(value: string) {
  const cleaned = value.replace(/[^0-9]/g, "");
  return cleaned ? Number(cleaned) : 0;
}

function parseCsvRows(csv: string) {
  const lines = csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((header) => header.trim().toLowerCase());
  return lines.slice(1).map((line) => {
    const values = line.split(",").map((value) => value.trim());
    return Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
  });
}

function findOmValue(text: string, labels: string[]) {
  for (const label of labels) {
    const pattern = new RegExp(`${label}\\s*[:\\-]\\s*(.+)`, "i");
    const match = text.match(pattern);
    if (match?.[1]) return match[1].split(/\n/)[0].trim();
  }
  return "";
}

function findPastedValue(text: string, labels: string[]) {
  return findOmValue(text, labels);
}

function addDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

function marketSignalType(status: string, squareFeet: number, notes: string) {
  const loweredNotes = notes.toLowerCase();
  if (loweredNotes.includes("expansion") || loweredNotes.includes("growing")) return "expansion";
  if (loweredNotes.includes("relocation") || loweredNotes.includes("move")) return "relocation";
  if (loweredNotes.includes("hiring") || loweredNotes.includes("headcount")) return "hiring";
  if (status === "pitching") return "active pursuit";
  if (squareFeet >= 25000) return "large footprint";
  return "lease event";
}

export async function createActivity(formData: FormData) {
  const companyId = asString(formData, "companyId");
  const leaseId = optionalString(formData, "leaseId");
  const contactId = optionalString(formData, "contactId");
  const occurredAt = asString(formData, "occurredAt");

  await prisma.activity.create({
    data: {
      type: asString(formData, "type") as ActivityType,
      subject: asString(formData, "subject"),
      notes: optionalString(formData, "notes"),
      occurredAt: parseDateInput(occurredAt),
      companyId,
      leaseId,
      contactId
    }
  });

  revalidatePath("/");
  revalidatePath("/activities");
  revalidatePath("/companies");
  revalidatePath("/pipeline");
  redirect("/activities");
}

export async function createContact(formData: FormData) {
  await prisma.contact.create({
    data: {
      name: asString(formData, "name"),
      title: asString(formData, "title"),
      email: optionalString(formData, "email"),
      phone: optionalString(formData, "phone"),
      linkedInUrl: optionalString(formData, "linkedInUrl"),
      notes: optionalString(formData, "notes"),
      companyId: asString(formData, "companyId")
    }
  });

  revalidatePath("/");
  revalidatePath("/contacts");
  revalidatePath("/companies");
  redirect("/contacts");
}

export async function createOpportunity(formData: FormData) {
  const pastedNotes = asString(formData, "pastedNotes");
  const companyName =
    asString(formData, "companyName") ||
    findPastedValue(pastedNotes, ["tenant", "company", "occupant"]) ||
    "New Opportunity";
  const property =
    asString(formData, "property") ||
    findPastedValue(pastedNotes, ["property", "building", "asset"]) ||
    "Property to confirm";
  const address =
    asString(formData, "address") ||
    findPastedValue(pastedNotes, ["address", "location"]) ||
    "Address to confirm";
  const suite = asString(formData, "suite") || findPastedValue(pastedNotes, ["suite", "unit"]);
  const squareFeet =
    parseNumber(asString(formData, "squareFeet")) ||
    parseNumber(findPastedValue(pastedNotes, ["square feet", "sf", "size", "rsf"])) ||
    1;
  const expiration =
    asString(formData, "expirationDate") ||
    findPastedValue(pastedNotes, ["expiration", "lease expiration", "lease expires", "expiry"]);
  const contactName =
    asString(formData, "contactName") ||
    findPastedValue(pastedNotes, ["contact", "decision maker"]) ||
    "";
  const contactTitle =
    asString(formData, "contactTitle") ||
    findPastedValue(pastedNotes, ["title", "role"]) ||
    "Contact";
  const email = asString(formData, "email") || findPastedValue(pastedNotes, ["email"]);
  const phone = asString(formData, "phone") || findPastedValue(pastedNotes, ["phone", "telephone"]);
  const status = (asString(formData, "status") || "cold") as PipelineStatus;
  const ownerName = optionalString(formData, "ownerName");
  const notes = [optionalString(formData, "notes"), pastedNotes ? `Pasted intake:\n${pastedNotes}` : null]
    .filter(Boolean)
    .join("\n\n");

  const company = await prisma.company.upsert({
    where: { name: companyName },
    update: {
      industry: optionalString(formData, "industry") ?? undefined,
      website: optionalString(formData, "website") ?? undefined,
      notes: notes || undefined
    },
    create: {
      name: companyName,
      industry: optionalString(formData, "industry"),
      website: optionalString(formData, "website"),
      notes: notes || null
    }
  });

  const lease = await prisma.lease.create({
    data: {
      property,
      address,
      suite: suite || null,
      squareFeet,
      expirationDate: parseDateInput(expiration),
      status,
      notes: notes || "Created through Add Opportunity workflow.",
      ownerName,
      source: pastedNotes ? "opportunity_parse" : "opportunity_form",
      companyId: company.id
    }
  });

  let contactId: string | undefined;
  if (contactName || email || phone) {
    const contact = await prisma.contact.create({
      data: {
        name: contactName || "Opportunity Contact",
        title: contactTitle,
        email: email || null,
        phone: phone || null,
        linkedInUrl: optionalString(formData, "linkedInUrl"),
        notes: "Created from opportunity intake.",
        companyId: company.id
      }
    });
    contactId = contact.id;
  }

  await prisma.activity.create({
    data: {
      type: "note",
      subject: "New opportunity created",
      notes: "Company, lease, contact, reminder, and market signal were generated from one intake.",
      companyId: company.id,
      contactId,
      leaseId: lease.id
    }
  });

  await prisma.reminder.create({
    data: {
      title: `Review ${company.name} opportunity`,
      dueDate: addDays(status === "pitching" ? 2 : status === "engaged" ? 5 : 7),
      notes: "Auto-created reminder from Add Opportunity workflow.",
      companyId: company.id,
      contactId,
      leaseId: lease.id
    }
  });

  const signalType = marketSignalType(status, squareFeet, notes);
  await prisma.marketSignal.create({
    data: {
      title: `${company.name} added to broker signal watchlist`,
      signalType,
      source: "Opportunity intake",
      sourceUrl: `https://www.google.com/search?q=${encodeURIComponent(`${company.name} ${address} expansion relocation lease`)}`,
      summary: "Auto-created from broker intake. Verify market movement before external outreach.",
      signalDate: new Date(),
      priority: squareFeet >= 25000 ? 88 : status === "pitching" ? 84 : status === "engaged" ? 76 : 68,
      companyId: company.id
    }
  });

  revalidatePath("/");
  revalidatePath("/companies");
  revalidatePath("/contacts");
  revalidatePath("/activities");
  revalidatePath("/pipeline");
  revalidatePath("/maps");
  revalidatePath("/discovery");
  revalidatePath("/reminders");
  redirect("/");
}

export async function updateLease(formData: FormData) {
  const leaseId = asString(formData, "leaseId");
  await prisma.lease.update({
    where: { id: leaseId },
    data: {
      property: asString(formData, "property"),
      address: asString(formData, "address"),
      suite: optionalString(formData, "suite"),
      squareFeet: Number(asString(formData, "squareFeet")),
      expirationDate: new Date(`${asString(formData, "expirationDate")}T12:00:00`),
      status: asString(formData, "status") as PipelineStatus,
      notes: optionalString(formData, "notes"),
      ownerName: optionalString(formData, "ownerName"),
      source: optionalString(formData, "source") ?? "manual"
    }
  });

  revalidatePath("/");
  revalidatePath("/pipeline");
  redirect("/");
}

export async function importCsv(formData: FormData) {
  const rows = parseCsvRows(asString(formData, "csv"));

  for (const row of rows) {
    const companyName = row.company || row.tenant || row.name;
    if (!companyName) continue;

    const company = await prisma.company.upsert({
      where: { name: companyName },
      update: {
        industry: row.industry || undefined,
        website: row.website || undefined,
        notes: row.company_notes || row.notes || undefined
      },
      create: {
        name: companyName,
        industry: row.industry || null,
        website: row.website || null,
        notes: row.company_notes || row.notes || null
      }
    });

    const lease = await prisma.lease.create({
      data: {
        property: row.property || "Imported Property",
        address: row.address || "Address needed",
        suite: row.suite || null,
        squareFeet: parseNumber(row.square_feet || row.sf || row.size),
        expirationDate: parseDateInput(row.expiration_date || row.lease_expiration || row.expiration),
        status: row.status || "cold",
        notes: row.lease_notes || row.notes || null,
        ownerName: row.owner || row.broker || null,
        source: "csv",
        companyId: company.id
      }
    });

    if (row.contact_name) {
      await prisma.contact.create({
        data: {
          name: row.contact_name,
          title: row.contact_title || "Contact",
          email: row.email || null,
          phone: row.phone || null,
          linkedInUrl: row.linkedin || row.linkedin_url || null,
          notes: row.contact_notes || null,
          companyId: company.id
        }
      });
    }

    await prisma.activity.create({
      data: {
        type: "note",
        subject: "Imported from CSV",
        notes: "Lease record created through CSV import.",
        companyId: company.id,
        leaseId: lease.id
      }
    });
  }

  revalidatePath("/");
  revalidatePath("/companies");
  revalidatePath("/contacts");
  revalidatePath("/activities");
  revalidatePath("/pipeline");
  redirect("/import-export");
}

export async function importOmText(formData: FormData) {
  const text = asString(formData, "omText");
  const companyName = findOmValue(text, ["tenant", "company", "occupant"]) || "OM Imported Tenant";
  const property = findOmValue(text, ["property", "building", "asset"]) || "OM Imported Property";
  const address = findOmValue(text, ["address", "location"]) || "Address needed";
  const suite = findOmValue(text, ["suite", "unit"]);
  const sf = parseNumber(findOmValue(text, ["square feet", "sf", "size", "rsf"]));
  const expiration = findOmValue(text, ["expiration", "lease expiration", "lease expires", "expiry"]);
  const contactName = findOmValue(text, ["contact", "decision maker"]);
  const email = findOmValue(text, ["email"]);
  const phone = findOmValue(text, ["phone", "telephone"]);

  const company = await prisma.company.upsert({
    where: { name: companyName },
    update: { notes: text.slice(0, 1000) },
    create: {
      name: companyName,
      notes: text.slice(0, 1000)
    }
  });

  const lease = await prisma.lease.create({
    data: {
      property,
      address,
      suite: suite || null,
      squareFeet: sf || 1,
      expirationDate: parseDateInput(expiration),
      status: "cold",
      notes: `Parsed from OM text.\n\n${text.slice(0, 1500)}`,
      ownerName: optionalString(formData, "ownerName"),
      source: "om_parse",
      companyId: company.id
    }
  });

  if (contactName || email || phone) {
    await prisma.contact.create({
      data: {
        name: contactName || "OM Contact",
        title: "Contact",
        email: email || null,
        phone: phone || null,
        notes: "Parsed from OM text.",
        companyId: company.id
      }
    });
  }

  await prisma.activity.create({
    data: {
      type: "note",
      subject: "Parsed OM text",
      notes: "Created lease record from pasted OM content.",
      companyId: company.id,
      leaseId: lease.id
    }
  });

  revalidatePath("/");
  revalidatePath("/om-parser");
  redirect("/");
}

export async function createReminder(formData: FormData) {
  await prisma.reminder.create({
    data: {
      title: asString(formData, "title"),
      dueDate: parseDateInput(asString(formData, "dueDate")),
      notes: optionalString(formData, "notes"),
      companyId: optionalString(formData, "companyId"),
      contactId: optionalString(formData, "contactId"),
      leaseId: optionalString(formData, "leaseId")
    }
  });

  revalidatePath("/reminders");
  redirect("/reminders");
}

export async function completeReminder(formData: FormData) {
  await prisma.reminder.update({
    where: { id: asString(formData, "reminderId") },
    data: { status: "done" }
  });

  revalidatePath("/reminders");
}

export async function createUser(formData: FormData) {
  await prisma.user.create({
    data: {
      name: asString(formData, "name"),
      email: asString(formData, "email"),
      role: asString(formData, "role") || "broker"
    }
  });

  revalidatePath("/team");
  redirect("/team");
}

export async function refreshMarketSignals() {
  const companies = await prisma.company.findMany({
    include: {
      leases: { orderBy: { expirationDate: "asc" } },
      marketSignals: true
    }
  });

  for (const company of companies) {
    if (company.marketSignals.length >= 2) continue;
    const lease = company.leases[0];
    if (!lease) continue;

    const signalType =
      lease.squareFeet >= 25000
        ? "large footprint"
        : lease.status === "engaged"
          ? "active pursuit"
          : lease.status === "pitching"
            ? "relocation"
            : "lease event";

    await prisma.marketSignal.create({
      data: {
        title: `${company.name} needs market check before lease expiration`,
        signalType,
        source: "Prototype scraper",
        sourceUrl: `https://www.google.com/search?q=${encodeURIComponent(`${company.name} San Diego expansion relocation hiring`)}`,
        summary:
          "Generated signal from company, lease timing, square footage, and pipeline status. In production this would be replaced by a news/API scraper.",
        signalDate: new Date(),
        priority: lease.squareFeet >= 25000 ? 88 : lease.status === "pitching" ? 84 : 70,
        companyId: company.id
      }
    });
  }

  revalidatePath("/companies");
  revalidatePath("/");
}
