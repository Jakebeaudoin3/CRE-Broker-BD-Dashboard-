export function formatDate(date?: Date | null) {
  if (!date) return "No activity";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export function statusBadgeClass(status: string) {
  if (status === "won" || status === "lost" || status === "not_a_fit") return "badge closed";
  if (status === "engaged" || status === "pitching") return "badge warm";
  return "badge";
}
