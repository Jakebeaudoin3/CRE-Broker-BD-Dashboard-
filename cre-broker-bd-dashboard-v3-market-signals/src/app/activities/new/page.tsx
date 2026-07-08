import { createActivity } from "@/app/actions";
import { PageHeader } from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";

export default async function NewActivityPage({
  searchParams
}: {
  searchParams: { companyId?: string; leaseId?: string };
}) {
  const [companies, contacts, leases] = await Promise.all([
    prisma.company.findMany({ orderBy: { name: "asc" } }),
    prisma.contact.findMany({ orderBy: { name: "asc" }, include: { company: true } }),
    prisma.lease.findMany({ orderBy: { expirationDate: "asc" }, include: { company: true } })
  ]);

  return (
    <>
      <PageHeader title="Log Activity" description="Record broker outreach and keep priority scoring fresh." />
      <form className="panel" action={createActivity}>
        <div className="form-grid" style={{ padding: 18 }}>
          <div className="field">
            <label htmlFor="companyId">Company</label>
            <select id="companyId" name="companyId" defaultValue={searchParams.companyId ?? ""} required>
              <option value="" disabled>
                Select company
              </option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="leaseId">Lease</label>
            <select id="leaseId" name="leaseId" defaultValue={searchParams.leaseId ?? ""}>
              <option value="">No lease link</option>
              {leases.map((lease) => (
                <option key={lease.id} value={lease.id}>
                  {lease.company.name} · {lease.property}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="contactId">Contact</label>
            <select id="contactId" name="contactId">
              <option value="">No contact link</option>
              {contacts.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {contact.name} · {contact.company.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="type">Type</label>
            <select id="type" name="type" required>
              <option value="call">Call</option>
              <option value="email">Email</option>
              <option value="meeting">Meeting</option>
              <option value="note">Note</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="occurredAt">Date</label>
            <input id="occurredAt" name="occurredAt" type="date" />
          </div>
          <div className="field">
            <label htmlFor="subject">Subject</label>
            <input id="subject" name="subject" required />
          </div>
          <div className="field full">
            <label htmlFor="notes">Notes</label>
            <textarea id="notes" name="notes" />
          </div>
        </div>
        <div className="form-actions" style={{ padding: "0 18px 18px" }}>
          <button className="button" type="submit">
            Save Activity
          </button>
        </div>
      </form>
    </>
  );
}
