import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";

export default async function ContactsPage() {
  const contacts = await prisma.contact.findMany({
    orderBy: [{ company: { name: "asc" } }, { name: "asc" }],
    include: { company: true }
  });

  return (
    <>
      <PageHeader title="Contacts" description="Decision makers, influencers, and tenant relationship notes.">
        <Link className="button" href="/contacts/new">
          <Plus size={18} /> Add Contact
        </Link>
      </PageHeader>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Title</th>
              <th>Company</th>
              <th>Email</th>
              <th>Phone</th>
              <th>LinkedIn</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {contacts.map((contact) => (
              <tr key={contact.id}>
                <td className="company-cell">{contact.name}</td>
                <td>{contact.title}</td>
                <td>{contact.company.name}</td>
                <td>{contact.email ?? "-"}</td>
                <td>{contact.phone ?? "-"}</td>
                <td>
                  {contact.linkedInUrl ? (
                    <a href={contact.linkedInUrl} target="_blank" rel="noreferrer">
                      Open
                    </a>
                  ) : (
                    "-"
                  )}
                </td>
                <td>{contact.notes ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
