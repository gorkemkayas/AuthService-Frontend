import { format } from "date-fns";

export function formatDate(dateIso: string): string {
  const d = new Date(dateIso);
  if (Number.isNaN(d.getTime())) return "-";
  return format(d, "dd.MM.yyyy HH:mm");
}
