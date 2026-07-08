import { importOmText } from "@/app/actions";
import { PageHeader } from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";

export default async function OmParserPage() {
  const users = await prisma.user.findMany({ orderBy: { name: "asc" } });

  return (
    <>
      <PageHeader
        title="OM Parser"
        description="Paste OM text to create a first-pass tenant lease record for broker review."
      />
      <section className="panel section-pad stack">
        <div>
          <h2>Paste Offering Memorandum Text</h2>
          <p className="subtle">
            This prototype parser looks for labels like Tenant, Company, Property, Address, Suite, SF,
            Expiration, Contact, Email, and Phone.
          </p>
        </div>
        <form action={importOmText} className="stack">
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
            <label htmlFor="omText">OM Text</label>
            <textarea
              id="omText"
              name="omText"
              required
              className="large-textarea"
              placeholder={"Tenant: Example Tenant\nProperty: UTC Office Plaza\nAddress: 123 Main St, San Diego, CA\nSuite: 400\nSF: 18,500\nExpiration: 2027-03-31\nContact: Jane Smith\nEmail: jane@example.com\nPhone: 619-555-0100"}
            />
          </div>
          <div className="form-actions">
            <button className="button" type="submit">
              Parse and Create Lease
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
