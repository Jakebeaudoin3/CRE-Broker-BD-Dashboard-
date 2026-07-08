import { Activity } from "@prisma/client";

export type PipelineStatus = "cold" | "engaged" | "pitching" | "won" | "lost" | "not_a_fit";

export type LeaseWithActivity = {
  status: string;
  squareFeet: number;
  expirationDate: Date;
  activities: Pick<Activity, "occurredAt">[];
};

const excludedStatuses = ["won", "lost", "not_a_fit"];

export function shouldShowOnDashboard(status: string) {
  return !excludedStatuses.includes(status);
}

export function daysUntil(date: Date, today = new Date()) {
  const start = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const end = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
}

export function daysSince(date?: Date | null, today = new Date()) {
  if (!date) return null;
  const start = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const end = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.floor((end - start) / (1000 * 60 * 60 * 24));
}

export function lastActivityDate(lease: LeaseWithActivity) {
  return lease.activities
    .map((activity) => activity.occurredAt)
    .sort((a, b) => b.getTime() - a.getTime())[0];
}

export function priorityScore(lease: LeaseWithActivity, today = new Date()) {
  if (!shouldShowOnDashboard(lease.status)) return 0;

  const untilExpiration = daysUntil(lease.expirationDate, today);
  const lastTouch = lastActivityDate(lease);
  const inactiveDays = daysSince(lastTouch, today);
  const sizeBoost = Math.min(20, Math.floor(lease.squareFeet / 5000));

  if (lease.status === "pitching") {
    return 80 + (inactiveDays !== null && inactiveDays >= 7 ? 35 : 0) + sizeBoost;
  }

  if (lease.status === "engaged") {
    return 65 + (inactiveDays !== null && inactiveDays >= 14 ? 35 : 0) + sizeBoost;
  }

  const expirationBoost =
    untilExpiration <= 0
      ? 65
      : untilExpiration <= 90
        ? 55
        : untilExpiration <= 180
          ? 42
          : untilExpiration <= 270
            ? 30
            : untilExpiration <= 365
              ? 18
              : 6;

  return Math.max(5, expirationBoost + sizeBoost);
}

export function priorityReason(lease: LeaseWithActivity, today = new Date()) {
  const untilExpiration = daysUntil(lease.expirationDate, today);
  const inactiveDays = daysSince(lastActivityDate(lease), today);

  if (lease.status === "pitching" && inactiveDays !== null && inactiveDays >= 7) {
    return `Pitching account has been quiet for ${inactiveDays} days.`;
  }

  if (lease.status === "engaged" && inactiveDays !== null && inactiveDays >= 14) {
    return `Engaged account needs a follow-up after ${inactiveDays} days.`;
  }

  if (lease.status === "cold") {
    if (untilExpiration < 0) return "Lease is already past expiration.";
    if (untilExpiration <= 90) return `Lease expires in ${untilExpiration} days.`;
    if (untilExpiration <= 365) return `Lease expires within ${Math.ceil(untilExpiration / 30)} months.`;
  }

  return "Active opportunity with recent lease timing or pipeline momentum.";
}

export function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}
