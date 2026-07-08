import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function cell(value: unknown) {
  const text = value instanceof Date ? value.toISOString().slice(0, 10) : String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET() {
  const leases = await prisma.lease.findMany({
    include: {
      company: { include: { contacts: true } },
      activities: { orderBy: { occurredAt: "desc" }, take: 1 }
    },
    orderBy: { expirationDate: "asc" }
  });

  const headers = [
    "company",
    "property",
    "address",
    "suite",
    "square_feet",
    "expiration_date",
    "status",
    "owner",
    "source",
    "primary_contact",
    "email",
    "phone",
    "last_activity"
  ];

  const rows = leases.map((lease) => {
    const contact = lease.company.contacts[0];
    return [
      lease.company.name,
      lease.property,
      lease.address,
      lease.suite,
      lease.squareFeet,
      lease.expirationDate,
      lease.status,
      lease.ownerName,
      lease.source,
      contact?.name,
      contact?.email,
      contact?.phone,
      lease.activities[0]?.occurredAt
    ].map(cell).join(",");
  });

  return new NextResponse([headers.join(","), ...rows].join("\n"), {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="cre-broker-leases.csv"'
    }
  });
}
