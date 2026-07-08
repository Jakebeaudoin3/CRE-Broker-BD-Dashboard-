import { Check } from "lucide-react";
import { completeReminder, createReminder } from "@/app/actions";
import { PageHeader } from "@/components/PageHeader";
import { formatDate } from "@/components/formatters";
import { prisma } from "@/lib/prisma";

export default async function RemindersPage() {
  const [reminders, companies, contacts, leases] = await Promise.all([
    prisma.reminder.findMany({
      orderBy: [{ status: "asc" }, { dueDate: "asc" }],
      include: { company: true, contact: true, lease: true }
    }),
    prisma.company.findMany({ orderBy: { name: "asc" } }),
    prisma.contact.findMany({ orderBy: { name: "asc" }, include: { company: true } }),
    prisma.lease.findMany({ orderBy: { expirationDate: "asc" }, include: { company: true } })
  ]);

  return (
    <>
      <PageHeader
        title="Reminders"
        description="Follow-up reminders and email-sync readiness for daily broker outreach."
      />
      <section className="panel section-pad stack">
        <div>
          <h2>Email Sync Status</h2>
          <p className="subtle">
            Email/calendar sync is integration-ready but not connected to a mailbox yet. Current reminders are stored locally.
          </p>
        </div>
        <form action={createReminder} className="form-grid">
          <div className="field">
            <label htmlFor="title">Reminder</label>
            <input id="title" name="title" required />
          </div>
          <div className="field">
            <label htmlFor="dueDate">Due Date</label>
            <input id="dueDate" name="dueDate" type="date" required />
          </div>
          <div className="field">
            <label htmlFor="companyId">Company</label>
            <select id="companyId" name="companyId">
              <option value="">No company link</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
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
            <label htmlFor="leaseId">Lease</label>
            <select id="leaseId" name="leaseId">
              <option value="">No lease link</option>
              {leases.map((lease) => (
                <option key={lease.id} value={lease.id}>
                  {lease.company.name} · {lease.property}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="notes">Notes</label>
            <input id="notes" name="notes" />
          </div>
          <div className="field full">
            <button className="button" type="submit">
              Add Reminder
            </button>
          </div>
        </form>
      </section>
      <div className="table-wrap top-gap">
        <table>
          <thead>
            <tr>
              <th>Due</th>
              <th>Reminder</th>
              <th>Status</th>
              <th>Company</th>
              <th>Contact</th>
              <th>Lease</th>
              <th>Done</th>
            </tr>
          </thead>
          <tbody>
            {reminders.map((reminder) => (
              <tr key={reminder.id}>
                <td>{formatDate(reminder.dueDate)}</td>
                <td className="company-cell">{reminder.title}</td>
                <td><span className="badge">{reminder.status}</span></td>
                <td>{reminder.company?.name ?? "-"}</td>
                <td>{reminder.contact?.name ?? "-"}</td>
                <td>{reminder.lease?.property ?? "-"}</td>
                <td>
                  {reminder.status === "open" ? (
                    <form action={completeReminder}>
                      <input type="hidden" name="reminderId" value={reminder.id} />
                      <button className="small-button secondary" type="submit">
                        <Check size={15} /> Done
                      </button>
                    </form>
                  ) : (
                    "-"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
