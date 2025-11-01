import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import TicketCard from "@/components/TicketCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Settings, Loader2, FileText } from "lucide-react";
import { useLocation } from "wouter";
import type { TicketStatus } from "@/components/StatusBadge";
import type { Priority } from "@/components/PriorityIndicator";
import type { TicketType } from "@/components/TypeTag";
import type { Ticket } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export default function TicketsListPage() {
  const [, setLocation] = useLocation();
  const [filterStatus, setFilterStatus] = useState<TicketStatus | "all">("all");

  const { data: tickets = [], isLoading } = useQuery<Ticket[]>({
    queryKey: ["/api/tickets"],
  });

  const filteredTickets = filterStatus === "all" 
    ? tickets 
    : tickets.filter(ticket => ticket.status === filterStatus);

  const ticketsWithFormatted = filteredTickets.map(ticket => ({
    ...ticket,
    status: ticket.status as TicketStatus,
    priority: ticket.priority as Priority,
    type: ticket.type as TicketType,
    timestamp: ticket.createdAt ? formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true }) : "Unknown"
  }));

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-semibold" data-testid="heading-tickets">Product Requests</h1>
            <Badge variant="secondary" className="text-xs" data-testid="badge-count">
              {tickets.length}
            </Badge>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation("/documentation")}
              data-testid="button-documentation"
            >
              <FileText className="w-4 h-4 mr-2" />
              Documentation
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation("/settings")}
              data-testid="button-settings"
            >
              <Settings className="w-4 h-4 mr-2" />
              Product Settings
            </Button>
          </div>
        </div>

        <div className="flex gap-2 mb-6" data-testid="filter-bar">
          <Button
            variant={filterStatus === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterStatus("all")}
            data-testid="button-filter-all"
          >
            All
          </Button>
          <Button
            variant={filterStatus === "drafted" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterStatus("drafted")}
            data-testid="button-filter-drafted"
          >
            Drafted
          </Button>
          <Button
            variant={filterStatus === "clarifying" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterStatus("clarifying")}
            data-testid="button-filter-clarifying"
          >
            Clarifying
          </Button>
          <Button
            variant={filterStatus === "confirmed" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterStatus("confirmed")}
            data-testid="button-filter-confirmed"
          >
            Confirmed
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-muted-foreground" />
            <p className="text-muted-foreground mt-4">Loading tickets...</p>
          </div>
        ) : ticketsWithFormatted.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              {filterStatus === "all" 
                ? "No tickets yet. Send an email to your AgentMail inbox to create the first one!" 
                : `No ${filterStatus} tickets found`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ticketsWithFormatted.map((ticket) => (
              <TicketCard key={ticket.id} {...ticket} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
