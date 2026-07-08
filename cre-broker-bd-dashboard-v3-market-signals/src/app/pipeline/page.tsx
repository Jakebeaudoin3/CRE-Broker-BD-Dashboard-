import Link from "next/link";
import { formatDate, formatNumber, statusBadgeClass } from "@/components/formatters";
import { PageHeader } from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { formatStatus, lastActivityDate, PipelineStatus, priorityScore } from "@/lib/scoring";

const statuses: PipelineStatus[] = ["cold", "engaged", "pitching", "won", "lost", "not_a_fit"];

export default async function PipelinePage() {
  const leases = await prisma.lease.findMany({
    include: {
      company: true,
      activities: { orderBy: { occurredAt: "desc" } }
    }
  });

  return (
    <>
      <PageHeader title="Pipeline" description="Tenant opportunities by broker pursuit stage." />
      <div className="kanban">
        {statuses.map((status) => {
          const laneLeases = leases
            .filter((lease) => lease.status === status)
            .sort((a, b) => priorityScore(b) - priorityScore(a));

          return (
            <section className="lane" key={status}>
              <div className="lane-title">
                <strong>{formatStatus(status)}</strong>
                <span className={statusBadgeClass(status)}>{laneLeases.length}</span>
              </div>
              {laneLeases.map((lease) => (
                <article className="pipeline-card" key={lease.id}>
                  <strong>{lease.company.name}</strong>
                  <div>{lease.property}</div>
                  <div className="subtle">
                    {formatNumber(lease.squareFeet)} SF · expires {formatDate(lease.expirationDate)}
                  </div>
                  <div className="subtle">Last touch: {formatDate(lastActivityDate(lease))}</div>
                  <div className="score">{priorityScore(lease)}</div>
                  <Link className="small-button secondary" href={`/leases/${lease.id}/edit`}>
                    Edit
                  </Link>
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
