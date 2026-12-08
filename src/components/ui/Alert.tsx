import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

type Tone = "error" | "success" | "info" | "warning";

const tones: Record<Tone, { cls: string; Icon: typeof Info }> = {
  error: { cls: "bg-status-declined-bg text-status-declined", Icon: CircleAlert },
  success: { cls: "bg-status-approved-bg text-status-approved", Icon: CircleCheck },
  info: { cls: "bg-status-info-bg text-status-info", Icon: Info },
  warning: { cls: "bg-status-pending-bg text-status-pending", Icon: TriangleAlert },
};

/**
 * A message box with an icon. Errors are announced with role="alert",
 * everything else with role="status".
 */
export function Alert({ tone = "info", title, children, action, className = "" }: {
  tone?: Tone;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const { cls, Icon } = tones[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex gap-3 rounded-2xl p-5 text-lg ${cls} ${className}`}>
      <Icon aria-hidden className="mt-1 size-6 shrink-0" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-bold">{title}</p>}
        {children && <div className={title ? "mt-1" : ""}>{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}
