import { ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";

const targetRoles = [
  "real estate",
  "facilities",
  "workplace",
  "operations",
  "finance",
  "chief operating officer"
];

function googleSearch(company: string, role: string) {
  return `https://www.google.com/search?q=${encodeURIComponent(`${company} ${role} LinkedIn San Diego`)}`;
}

function linkedInSearch(company: string, role: string) {
  return `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(`${company} ${role}`)}`;
}

export default async function DiscoveryPage() {
  const companies = await prisma.company.findMany({
    orderBy: { name: "asc" },
    include: { contacts: true, leases: true }
  });

  return (
    <>
      <PageHeader
        title="Contact Discovery"
        description="Integration-ready contact discovery workflow with search targets for likely decision makers."
      />
      <div className="grid">
        {companies.map((company) => (
          <article className="card" key={company.id}>
            <h2>{company.name}</h2>
            <div className="subtle">
              {company.contacts.length} known contacts · {company.leases.length} lease record
              {company.leases.length === 1 ? "" : "s"}
            </div>
            <div className="mini-list">
              {targetRoles.slice(0, 4).map((role) => (
                <div className="mini-item discovery-row" key={role}>
                  <strong>{role}</strong>
                  <div className="toolbar left">
                    <a className="small-button secondary" href={googleSearch(company.name, role)} target="_blank" rel="noreferrer">
                      <ExternalLink size={15} /> Google
                    </a>
                    <a className="small-button secondary" href={linkedInSearch(company.name, role)} target="_blank" rel="noreferrer">
                      <ExternalLink size={15} /> LinkedIn
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
