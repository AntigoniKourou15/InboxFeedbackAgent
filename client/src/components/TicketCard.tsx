import { Card } from "@/components/ui/card";
import StatusBadge, { type TicketStatus } from "./StatusBadge";
import PriorityIndicator, { type Priority } from "./PriorityIndicator";
import TypeTag, { type TicketType } from "./TypeTag";
import { FileText } from "lucide-react";
import { Link } from "wouter";

interface TicketCardProps {
  id: string;
  status: TicketStatus;
  priority: Priority;
  type: TicketType;
  title: string;
  summary: string;
  component: string;
  sender: string;
  timestamp: string;
}

export default function TicketCard({
  id,
  status,
  priority,
  type,
  title,
  summary,
  component,
  sender,
  timestamp,
}: TicketCardProps) {
  return (
    <Link href={`/tickets/${id}`}>
      <Card 
        className="p-6 hover-elevate active-elevate-2 cursor-pointer transition-all duration-200" 
        data-testid={`card-ticket-${id}`}
      >
        <div className="flex items-start justify-between mb-3 gap-4">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-muted-foreground" />
            <TypeTag type={type} />
          </div>
          <StatusBadge status={status} />
        </div>

        <div className="mb-3">
          <div className="flex items-center gap-2 mb-2">
            <PriorityIndicator priority={priority} />
          </div>
          <h3 className="text-base font-semibold mb-2 line-clamp-1" data-testid={`text-title-${id}`}>
            {title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-summary-${id}`}>
            {summary}
          </p>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground gap-4">
          <div className="flex items-center gap-4">
            <span className="px-2.5 py-1 rounded bg-muted text-xs font-medium" data-testid={`text-component-${id}`}>
              {component}
            </span>
            <span className="font-mono" data-testid={`text-sender-${id}`}>{sender}</span>
          </div>
          <span data-testid={`text-timestamp-${id}`}>{timestamp}</span>
        </div>
      </Card>
    </Link>
  );
}
