import { Badge } from "@/components/ui/badge";

export type TicketStatus = "drafted" | "clarifying" | "confirmed" | "closed";

interface StatusBadgeProps {
  status: TicketStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const getVariant = () => {
    switch (status) {
      case "drafted":
        return "secondary";
      case "clarifying":
        return "default";
      case "confirmed":
        return "default";
      case "closed":
        return "secondary";
      default:
        return "secondary";
    }
  };

  const getLabel = () => {
    return status.toUpperCase();
  };

  return (
    <Badge variant={getVariant()} className="text-xs font-medium uppercase tracking-wide" data-testid={`badge-status-${status}`}>
      {getLabel()}
    </Badge>
  );
}
