"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus, Pencil, UserPlus } from "lucide-react";
import { formatStatus, lastActivityDate, priorityReason, priorityScore } from "@/lib/scoring";
import { formatDate, formatNumber, statusBadgeClass } from "@/components/formatters";

type LeaseRow = {
  id: string;
  property: string;
  address: string;
  suite: string | null;
  squareFeet: number;
  expirationDate: Date | string;
  status: string;
  notes: string | null;
  company: {
    id: string;
    name: string;
    contacts: {
      id: string;
      name: string;
      title: string;
      email: string | null;
      phone: string | null;
      linkedInUrl: string | null;
      notes: string | null;
    }[];
  };
  activities: {
    id: string;
    type: string;
    subject: string;
    notes: string | null;
    occurredAt: Date | string;
  }[];
};

function asDate(date: Date | string) {
  return date instanceof Date ? date : new Date(date);
}

function scoreableLease(lease: LeaseRow) {
  return {
    ...lease,
    expirationDate: asDate(lease.expirationDate),
    activities: lease.activities.map((activity) => ({
      ...activity,
      occurredAt: asDate(activity.occurredAt)
    }))
  };
}

export function LeaseTable({ leases }: { leases: LeaseRow[] }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Company</th>
            <th>Property</th>
            <th>Address</th>
            <th>Suite</th>
            <th>SF</th>
            <th>Expiration</th>
            <th>Status</th>
            <th>Last Activity</th>
            <th>Reason to Call</th>
            <th>Score</th>
          </tr>
        </thead>
        {leases.map((lease) => {
            const normalizedLease = scoreableLease(lease);
            const score = priorityScore(normalizedLease);
            const reason = priorityReason(normalizedLease);
            const isExpanded = Boolean(expanded[lease.id]);
            return (
              <tbody key={lease.id} className="lease-group">
                <tr>
                  <td className="company-cell">
                    <button
                      className="row-toggle"
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpanded((current) => ({ ...current, [lease.id]: !isExpanded }))}
                    >
                      <span aria-hidden="true">{isExpanded ? "-" : "+"}</span>
                      {lease.company.name}
                    </button>
                  </td>
                  <td>{lease.property}</td>
                  <td>{lease.address}</td>
                  <td>{lease.suite ?? "-"}</td>
                  <td>{formatNumber(lease.squareFeet)}</td>
                  <td>{formatDate(asDate(lease.expirationDate))}</td>
                  <td>
                    <span className={statusBadgeClass(lease.status)}>{formatStatus(lease.status)}</span>
                  </td>
                  <td>{formatDate(lastActivityDate(normalizedLease))}</td>
                  <td>
                    <div className="reason-cell">{reason}</div>
                  </td>
                  <td>
                    <span className="score">{score}</span>
                  </td>
                </tr>
                {isExpanded ? (
                  <tr className="detail-row">
                    <td colSpan={10}>
                      <div className="expanded">
                      <section>
                        <h2>Contacts</h2>
                        <div className="mini-list">
                          {lease.company.contacts.map((contact) => (
                            <div className="mini-item" key={contact.id}>
                              <strong>{contact.name}</strong>
                              <div className="subtle">{contact.title}</div>
                              <div>{contact.email ?? "No email"}</div>
                              <div>{contact.phone ?? "No phone"}</div>
                            </div>
                          ))}
                        </div>
                      </section>
                      <section>
                        <h2>Notes</h2>
                        <p>{lease.notes ?? "No lease notes yet."}</p>
                        <p className="subtle">{priorityReason(normalizedLease)}</p>
                      </section>
                      <section>
                        <h2>Activity History</h2>
                        <div className="mini-list">
                          {lease.activities.slice(0, 4).map((activity) => (
                            <div className="mini-item" key={activity.id}>
                              <strong>{activity.subject}</strong>
                              <div className="subtle">
                                {activity.type} · {formatDate(asDate(activity.occurredAt))}
                              </div>
                              <div>{activity.notes}</div>
                            </div>
                          ))}
                        </div>
                        <div className="form-actions">
                          <Link className="small-button" href={`/activities/new?leaseId=${lease.id}&companyId=${lease.company.id}`}>
                            <Plus size={15} /> Add Activity
                          </Link>
                          <Link className="small-button secondary" href={`/contacts/new?companyId=${lease.company.id}`}>
                            <UserPlus size={15} /> Add Contact
                          </Link>
                          <Link className="small-button secondary" href={`/leases/${lease.id}/edit`}>
                            <Pencil size={15} /> Edit Lease
                          </Link>
                        </div>
                      </section>
                      </div>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            );
        })}
      </table>
    </div>
  );
}
