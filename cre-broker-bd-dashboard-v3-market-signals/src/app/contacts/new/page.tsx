import { createContact } from "@/app/actions";
import { PageHeader } from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";

export default async function NewContactPage({
  searchParams
}: {
  searchParams: { companyId?: string };
}) {
  const companies = await prisma.company.findMany({ orderBy: { name: "asc" } });

  return (
    <>
      <PageHeader title="Add Contact" description="Attach a contact to a tenant company." />
      <form className="panel" action={createContact}>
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
            <label htmlFor="name">Name</label>
            <input id="name" name="name" required />
          </div>
          <div className="field">
            <label htmlFor="title">Title</label>
            <input id="title" name="title" required />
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
          <div className="field full">
            <label htmlFor="notes">Notes</label>
            <textarea id="notes" name="notes" />
          </div>
        </div>
        <div className="form-actions" style={{ padding: "0 18px 18px" }}>
          <button className="button" type="submit">
            Save Contact
          </button>
        </div>
      </form>
    </>
  );
}
