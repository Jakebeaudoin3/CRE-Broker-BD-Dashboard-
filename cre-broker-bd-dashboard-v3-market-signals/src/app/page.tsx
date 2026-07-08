import { PageHeader } from "@/components/PageHeader";
import { LeaseTable } from "@/components/LeaseTable";
import { prisma } from "@/lib/prisma";
import { daysUntil, priorityScore, shouldShowOnDashboard } from "@/lib/scoring";
import { ArrowRight, Brain, CheckCircle2, FileSearch, Radar, Sparkles } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const leases = await prisma.lease.findMany({
    include: {
      company: { include: { contacts: true } },
      activities: { orderBy: { occurredAt: "desc" } }
    }
  });

  const dashboardLeases = leases
    .filter((lease) => shouldShowOnDashboard(lease.status))
    .sort((a, b) => priorityScore(b) - priorityScore(a));

  const expiringSoon = dashboardLeases.filter((lease) => daysUntil(lease.expirationDate) <= 180).length;
  const staleEngaged = dashboardLeases.filter((lease) => priorityScore(lease) >= 100).length;
  const totalSquareFeet = dashboardLeases.reduce((sum, lease) => sum + lease.squareFeet, 0);

  return (
    <>
      <PageHeader
        title="AI-Powered Broker BD Dashboard"
        description="A working demo that turns lease timing, market signals, contacts, and follow-ups into a daily call list."
      />
      <section className="demo-hero">
        <div className="demo-copy">
          <span className="eyebrow">
            <Sparkles size={15} aria-hidden="true" /> Live broker workflow demo
          </span>
          <h2>Know who to call, why now, and what to do next.</h2>
          <p>
            This prototype shows how AI can help a commercial real estate team convert scattered tenant data into
            prioritized outreach, cleaner account research, and repeatable follow-up discipline.
          </p>
          <div className="hero-actions">
            <Link className="button" href="/companies">
              <Radar size={18} /> View Market Signals
            </Link>
            <Link className="button secondary" href="/om-parser">
              <FileSearch size={18} /> Try OM Parser
            </Link>
          </div>
        </div>
        <div className="demo-panel" aria-label="Demo highlights">
          <div className="demo-panel-row">
            <Brain size={20} aria-hidden="true" />
            <div>
              <strong>Priority scoring</strong>
              <span>Ranks tenants by lease timing, deal stage, silence gaps, and footprint size.</span>
            </div>
          </div>
          <div className="demo-panel-row">
            <Radar size={20} aria-hidden="true" />
            <div>
              <strong>Signal watchlist</strong>
              <span>Surfaces expansion, relocation, hiring, and lease-event cues for verification.</span>
            </div>
          </div>
          <div className="demo-panel-row">
            <CheckCircle2 size={20} aria-hidden="true" />
            <div>
              <strong>Follow-up system</strong>
              <span>Connects contacts, activity history, reminders, and pipeline status in one workflow.</span>
            </div>
          </div>
        </div>
      </section>
      <section className="stats">
        <div className="stat">
          <strong>{dashboardLeases.length}</strong>
          <span className="subtle">Active targets</span>
        </div>
        <div className="stat">
          <strong>{expiringSoon}</strong>
          <span className="subtle">Expiring within 6 months</span>
        </div>
        <div className="stat">
          <strong>{staleEngaged}</strong>
          <span className="subtle">Needs follow-up now</span>
        </div>
        <div className="stat">
          <strong>{leases.length - dashboardLeases.length}</strong>
          <span className="subtle">Closed or disqualified</span>
        </div>
      </section>
      <section className="demo-strip">
        <div>
          <strong>{totalSquareFeet.toLocaleString()} SF tracked</strong>
          <span className="subtle">Demo tenant footprint across active opportunities.</span>
        </div>
        <div>
          <strong>Suggested demo flow</strong>
          <span className="subtle">Open a top lease, review the reason to call, then check Companies and Pipeline.</span>
        </div>
        <Link href="/pipeline">
          Pipeline view <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>
      <LeaseTable leases={dashboardLeases} />
    </>
  );
}
