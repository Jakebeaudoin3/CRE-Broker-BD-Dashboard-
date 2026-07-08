import { ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { formatDate, formatNumber, statusBadgeClass } from "@/components/formatters";
import { prisma } from "@/lib/prisma";
import { formatStatus, priorityScore, shouldShowOnDashboard } from "@/lib/scoring";

function mapUrl(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

export default async function MapsPage() {
  const leases = await prisma.lease.findMany({
    include: { company: true, activities: true },
    orderBy: { expirationDate: "asc" }
  });
  const activeLeases = leases.filter((lease) => shouldShowOnDashboard(lease.status));

  return (
    <>
      <PageHeader title="Maps" description="Map-ready lease targets with direct property search links." />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Company</th>
              <th>Property</th>
              <th>Address</th>
              <th>SF</th>
              <th>Expiration</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Map</th>
            </tr>
          </thead>
          <tbody>
            {activeLeases.map((lease) => (
              <tr key={lease.id}>
                <td className="company-cell">{lease.company.name}</td>
                <td>{lease.property}</td>
                <td>{lease.address}</td>
                <td>{formatNumber(lease.squareFeet)}</td>
                <td>{formatDate(lease.expirationDate)}</td>
                <td>
                  <span className={statusBadgeClass(lease.status)}>{formatStatus(lease.status)}</span>
                </td>
                <td>
                  <span className="score">{priorityScore(lease)}</span>
                </td>
                <td>
                  <a className="small-button secondary" href={mapUrl(lease.address)} target="_blank" rel="noreferrer">
                    <ExternalLink size={15} /> Open
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
