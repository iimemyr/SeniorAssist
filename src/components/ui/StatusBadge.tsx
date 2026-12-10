import { Check, CircleCheck, CircleX, Clock, Search } from "lucide-react";
import { seniorStatusLabel, statusLabel, type RequestStatus } from "@/lib/models";

const styles: Record<RequestStatus, { cls: string; Icon: typeof Clock }> = {
  pending: { cls: "bg-status-pending-bg text-status-pending", Icon: Clock },
  in_review: { cls: "bg-status-review-bg text-status-review", Icon: Search },
  approved: { cls: "bg-status-approved-bg text-status-approved", Icon: Check },
  completed: { cls: "bg-status-completed-bg text-status-completed", Icon: CircleCheck },
  declined: { cls: "bg-status-declined-bg text-status-declined", Icon: CircleX },
};

/** Request status as icon + word + color, so it never relies on color alone. */
export function StatusBadge({ status, className = "", forSenior = false }: { status: RequestStatus; className?: string; /** Senior pages say "Sent" for a new request; staff see "Pending". */ forSenior?: boolean }) {
  const style = styles[status] ?? styles.pending;
  const { Icon } = style;
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-base font-semibold ${style.cls} ${className}`}>
      <Icon aria-hidden className="size-5" />
      {(forSenior ? seniorStatusLabel : statusLabel)[status] ?? status}
    </span>
  );
}
