import { notFound } from "next/navigation";
import { updateLease } from "@/app/actions";
import { PageHeader } from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { formatStatus, PipelineStatus } from "@/lib/scoring";

const statuses: PipelineStatus[] = ["cold", "engaged", "pitching", "won", "lost", "not_a_fit"];

function toDateInput(date: Date) {
  return date.toISOString().slice(0, 10);
}

export default async function EditLeasePage({ params }: { params: { id: string } }) {
  const lease = await prisma.lease.findUnique({
    where: { id: params.id },
    include: { company: true }
  });
  const users = await prisma.user.findMany({ orderBy: { name: "asc" } });

  if (!lease) notFound();

  return (
    <>
      <PageHeader title="Edit Lease" description={`${lease.company.name} lease record and pipeline status.`} />
      <form className="panel" action={updateLease}>
        <input type="hidden" name="leaseId" value={lease.id} />
        <div className="form-grid" style={{ padding: 18 }}>
          <div className="field">
            <label htmlFor="property">Property</label>
            <input id="property" name="property" defaultValue={lease.property} required />
          </div>
          <div className="field">
            <label htmlFor="address">Address</label>
            <input id="address" name="address" defaultValue={lease.address} required />
          </div>
          <div className="field">
            <label htmlFor="suite">Suite</label>
            <input id="suite" name="suite" defaultValue={lease.suite ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="squareFeet">Square Feet</label>
            <input id="squareFeet" name="squareFeet" type="number" min="1" defaultValue={lease.squareFeet} required />
          </div>
          <div className="field">
            <label htmlFor="expirationDate">Lease Expiration Date</label>
            <input
              id="expirationDate"
              name="expirationDate"
              type="date"
              defaultValue={toDateInput(lease.expirationDate)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="status">Status</label>
            <select id="status" name="status" defaultValue={lease.status} required>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="ownerName">Broker Owner</label>
            <select id="ownerName" name="ownerName" defaultValue={lease.ownerName ?? ""}>
              <option value="">Unassigned</option>
              {users.map((user) => (
                <option key={user.id} value={user.name}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="source">Source</label>
            <input id="source" name="source" defaultValue={lease.source} />
          </div>
          <div className="field full">
            <label htmlFor="notes">Notes</label>
            <textarea id="notes" name="notes" defaultValue={lease.notes ?? ""} />
          </div>
        </div>
        <div className="form-actions" style={{ padding: "0 18px 18px" }}>
          <button className="button" type="submit">
            Save Lease
          </button>
        </div>
      </form>
    </>
  );
}
