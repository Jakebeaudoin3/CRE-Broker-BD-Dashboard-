import { createOpportunity } from "@/app/actions";
import { PageHeader } from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";

export default async function NewOpportunityPage() {
  const users = await prisma.user.findMany({ orderBy: { name: "asc" } });

  return (
    <>
      <PageHeader
        title="Add Opportunity"
        description="Enter one tenant or property intake and automatically update the dashboard, pipeline, contacts, reminders, maps, and signals."
      />
      <section className="panel section-pad stack">
        <div className="intake-note">
          <strong>Fastest path</strong>
          <span>
            Paste rough notes from an OM, email, call, or broker research. Fill any known fields below to override the parser.
          </span>
        </div>
        <form action={createOpportunity} className="stack">
          <div className="field">
            <label htmlFor="pastedNotes">Paste Intake Notes</label>
            <textarea
              id="pastedNotes"
              name="pastedNotes"
              className="large-textarea"
              placeholder={"Tenant: Example Tenant\nProperty: UTC Office Plaza\nAddress: 123 Main St, San Diego, CA\nSuite: 400\nSF: 18,500\nExpiration: 2027-03-31\nContact: Jane Smith\nTitle: VP Operations\nEmail: jane@example.com\nPhone: 619-555-0100\nNotes: Expansion candidate near UTC."}
            />
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="companyName">Company / Tenant</label>
              <input id="companyName" name="companyName" />
            </div>
            <div className="field">
              <label htmlFor="industry">Industry</label>
              <input id="industry" name="industry" />
            </div>
            <div className="field">
              <label htmlFor="property">Property</label>
              <input id="property" name="property" />
            </div>
            <div className="field">
              <label htmlFor="address">Address</label>
              <input id="address" name="address" />
            </div>
            <div className="field">
              <label htmlFor="suite">Suite</label>
              <input id="suite" name="suite" />
            </div>
            <div className="field">
              <label htmlFor="squareFeet">Square Feet</label>
              <input id="squareFeet" name="squareFeet" inputMode="numeric" />
            </div>
            <div className="field">
              <label htmlFor="expirationDate">Lease Expiration</label>
              <input id="expirationDate" name="expirationDate" type="date" />
            </div>
            <div className="field">
              <label htmlFor="status">Pipeline Status</label>
              <select id="status" name="status" defaultValue="cold">
                <option value="cold">Cold</option>
                <option value="engaged">Engaged</option>
                <option value="pitching">Pitching</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="contactName">Contact Name</label>
              <input id="contactName" name="contactName" />
            </div>
            <div className="field">
              <label htmlFor="contactTitle">Contact Title</label>
              <input id="contactTitle" name="contactTitle" />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" />
            </div>
            <div className="field">
              <label htmlFor="phone">Phone</label>
              <input id="phone" name="phone" />
            </div>
            <div className="field">
              <label htmlFor="linkedInUrl">LinkedIn URL</label>
              <input id="linkedInUrl" name="linkedInUrl" type="url" />
            </div>
            <div className="field">
              <label htmlFor="website">Company Website</label>
              <input id="website" name="website" type="url" />
            </div>
            <div className="field">
              <label htmlFor="ownerName">Broker Owner</label>
              <select id="ownerName" name="ownerName">
                <option value="">Unassigned</option>
                {users.map((user) => (
                  <option key={user.id} value={user.name}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="notes">Broker Notes</label>
              <input id="notes" name="notes" />
            </div>
          </div>
          <div className="automation-preview">
            <strong>On submit, the app creates:</strong>
            <span>company, contact, lease, pipeline card, activity note, follow-up reminder, map link, discovery searches, and market signal.</span>
          </div>
          <div className="form-actions">
            <button className="button" type="submit">
              Create Opportunity
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
