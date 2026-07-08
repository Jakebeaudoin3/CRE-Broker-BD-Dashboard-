import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { formatDate } from "@/components/formatters";
import { prisma } from "@/lib/prisma";

export default async function ActivitiesPage() {
  const activities = await prisma.activity.findMany({
    orderBy: { occurredAt: "desc" },
    include: { company: true, contact: true, lease: true }
  });

  return (
    <>
      <PageHeader title="Activities" description="Calls, emails, meetings, and notes across the tenant pipeline.">
        <Link className="button" href="/activities/new">
          <Plus size={18} /> Log Activity
        </Link>
      </PageHeader>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Subject</th>
              <th>Company</th>
              <th>Contact</th>
              <th>Lease</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {activities.map((activity) => (
              <tr key={activity.id}>
                <td>{formatDate(activity.occurredAt)}</td>
                <td><span className="badge">{activity.type}</span></td>
                <td className="company-cell">{activity.subject}</td>
                <td>{activity.company.name}</td>
                <td>{activity.contact?.name ?? "-"}</td>
                <td>{activity.lease?.property ?? "-"}</td>
                <td>{activity.notes ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
