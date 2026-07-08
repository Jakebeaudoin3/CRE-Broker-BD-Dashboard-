import Link from "next/link";
import { Download } from "lucide-react";
import { importCsv } from "@/app/actions";
import { PageHeader } from "@/components/PageHeader";

const sampleCsv = `company,property,address,suite,square_feet,expiration_date,status,owner,contact_name,contact_title,email,phone,notes
Example Tenant,Example Office Plaza,"123 Market St, San Diego, CA",400,18500,2027-03-31,cold,Alex Morgan,Jane Smith,COO,jane@example.com,619-555-0100,Imported demo row`;

export default function ImportExportPage() {
  return (
    <>
      <PageHeader title="CSV Import / Export" description="Move lease data in and out of the dashboard.">
        <Link className="button" href="/import-export/export">
          <Download size={18} /> Export CSV
        </Link>
      </PageHeader>
      <section className="panel section-pad stack">
        <div>
          <h2>Import Lease CSV</h2>
          <p className="subtle">
            Paste CSV rows with columns like company, property, address, suite, square_feet, expiration_date,
            status, owner, contact_name, contact_title, email, phone, and notes.
          </p>
        </div>
        <form action={importCsv} className="stack">
          <div className="field">
            <label htmlFor="csv">CSV</label>
            <textarea id="csv" name="csv" className="large-textarea" defaultValue={sampleCsv} required />
          </div>
          <div className="form-actions">
            <button className="button" type="submit">
              Import CSV
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
