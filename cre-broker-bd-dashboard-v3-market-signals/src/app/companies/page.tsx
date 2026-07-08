import Link from "next/link";
import { Building2, ExternalLink, RefreshCw, TrendingUp } from "lucide-react";
import { refreshMarketSignals } from "@/app/actions";
import { PageHeader } from "@/components/PageHeader";
import { formatDate, formatNumber, statusBadgeClass } from "@/components/formatters";
import { prisma } from "@/lib/prisma";
import { formatStatus } from "@/lib/scoring";

function newsSearchUrl(companyName: string) {
  return `https://www.google.com/search?tbm=nws&q=${encodeURIComponent(`${companyName} San Diego expansion relocation hiring funding lease`)}`;
}

export default async function CompaniesPage() {
  const companies = await prisma.company.findMany({
    orderBy: { name: "asc" },
    include: {
      contacts: true,
      leases: { orderBy: { expirationDate: "asc" } },
      activities: { orderBy: { occurredAt: "desc" }, take: 5 },
      marketSignals: { orderBy: [{ priority: "desc" }, { signalDate: "desc" }], take: 3 }
    }
  });
  const topSignals = companies
    .flatMap((company) => company.marketSignals.map((signal) => ({ ...signal, company })))
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 6);

  return (
    <>
      <PageHeader
        title="Companies"
        description="Tenant account view with linked contacts, leases, activity, and market movement signals."
      >
        <form action={refreshMarketSignals}>
          <button className="button" type="submit">
            <RefreshCw size={18} /> Refresh Signals
          </button>
        </form>
      </PageHeader>
      <section className="panel section-pad stack">
        <div className="signal-header">
          <div>
            <h2>
              <TrendingUp size={18} aria-hidden="true" /> Market Movement Watchlist
            </h2>
            <p className="subtle">
              Prototype news scraper view. Signals should be verified before broker outreach.
            </p>
          </div>
          <span className="badge warm">{topSignals.length} active signals</span>
        </div>
        <div className="signal-grid">
          {topSignals.map((signal) => (
            <article className="signal-card" key={signal.id}>
              <div className="signal-topline">
                <span className="badge warm">{signal.signalType}</span>
                <strong>{signal.priority}</strong>
              </div>
              <h2>{signal.company.name}</h2>
              <strong>{signal.title}</strong>
              <p>{signal.summary}</p>
              <div className="subtle">
                {signal.source} · {formatDate(signal.signalDate)}
              </div>
              <a className="small-button secondary" href={signal.sourceUrl ?? newsSearchUrl(signal.company.name)} target="_blank" rel="noreferrer">
                <ExternalLink size={15} /> Verify News
              </a>
            </article>
          ))}
        </div>
      </section>
      <div className="grid">
        {companies.map((company) => (
          <article className="card" key={company.id}>
            <h2>
              <Building2 size={17} aria-hidden="true" /> {company.name}
            </h2>
            <div className="subtle">{company.industry ?? "Tenant"}</div>
            <div className="mini-list">
              <strong>Market Signals</strong>
              {company.marketSignals.length ? (
                company.marketSignals.map((signal) => (
                  <div className="mini-item" key={signal.id}>
                    <div className="signal-topline">
                      <span className="badge warm">{signal.signalType}</span>
                      <strong>{signal.priority}</strong>
                    </div>
                    <strong>{signal.title}</strong>
                    <div className="subtle">{formatDate(signal.signalDate)} · {signal.source}</div>
                    <div>{signal.summary}</div>
                    <a href={signal.sourceUrl ?? newsSearchUrl(company.name)} target="_blank" rel="noreferrer">
                      Verify market movement
                    </a>
                  </div>
                ))
              ) : (
                <div className="subtle">No market movement found yet.</div>
              )}
              <a className="small-button secondary" href={newsSearchUrl(company.name)} target="_blank" rel="noreferrer">
                <ExternalLink size={15} /> Search News
              </a>
            </div>
            <div className="mini-list">
              {company.leases.map((lease) => (
                <div className="mini-item" key={lease.id}>
                  <strong>{lease.property}</strong>
                  <div>{lease.address}</div>
                  <div className="subtle">
                    {formatNumber(lease.squareFeet)} SF · expires {formatDate(lease.expirationDate)}
                  </div>
                  <span className={statusBadgeClass(lease.status)}>{formatStatus(lease.status)}</span>
                </div>
              ))}
            </div>
            <div className="mini-list">
              <strong>Contacts</strong>
              {company.contacts.map((contact) => (
                <div key={contact.id}>
                  {contact.name}, <span className="subtle">{contact.title}</span>
                </div>
              ))}
            </div>
            <div className="mini-list">
              <strong>Recent Activity</strong>
              {company.activities.length ? (
                company.activities.map((activity) => (
                  <div className="mini-item" key={activity.id}>
                    <div>{activity.subject}</div>
                    <div className="subtle">{formatDate(activity.occurredAt)}</div>
                  </div>
                ))
              ) : (
                <div className="subtle">No activity logged.</div>
              )}
            </div>
            <div className="form-actions">
              <Link className="small-button" href={`/activities/new?companyId=${company.id}`}>
                Add Activity
              </Link>
              <Link className="small-button secondary" href={`/contacts/new?companyId=${company.id}`}>
                Add Contact
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
