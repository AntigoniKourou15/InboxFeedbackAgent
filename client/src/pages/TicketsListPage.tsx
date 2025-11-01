import { useState } from "react";
import TicketCard from "@/components/TicketCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Settings } from "lucide-react";
import { useLocation } from "wouter";
import type { TicketStatus } from "@/components/StatusBadge";

// TODO: remove mock functionality
const mockTickets = [
  {
    id: "1",
    status: "clarifying" as TicketStatus,
    priority: "p1" as const,
    type: "feature" as const,
    title: "Add export functionality to reports",
    summary: "Users need to export report data to CSV and Excel formats for offline analysis and sharing with stakeholders.",
    component: "reports",
    sender: "sarah@nekod.co",
    timestamp: "2 hours ago"
  },
  {
    id: "2",
    status: "confirmed" as TicketStatus,
    priority: "p2" as const,
    type: "bug" as const,
    title: "Login form validation not working",
    summary: "Email validation is not triggering properly on the login form, allowing invalid emails to be submitted.",
    component: "onboarding",
    sender: "mike@abnamro.com",
    timestamp: "5 hours ago"
  },
  {
    id: "3",
    status: "drafted" as TicketStatus,
    priority: "p1" as const,
    type: "ux" as const,
    title: "Improve risk assessment dashboard layout",
    summary: "Current dashboard layout is confusing for new users. Need better visual hierarchy and clearer call-to-actions.",
    component: "risk",
    sender: "lisa@nekod.co",
    timestamp: "1 day ago"
  },
  {
    id: "4",
    status: "clarifying" as TicketStatus,
    priority: "p3" as const,
    type: "feature" as const,
    title: "Add payment history search",
    summary: "Users want to search through payment history by date range, amount, and transaction type.",
    component: "billing",
    sender: "john@abnamro.com",
    timestamp: "2 days ago"
  },
  {
    id: "5",
    status: "confirmed" as TicketStatus,
    priority: "p2" as const,
    type: "bug" as const,
    title: "Report generation timeout",
    summary: "Large reports are timing out after 30 seconds. Need to optimize query performance or increase timeout.",
    component: "reports",
    sender: "emma@nekod.co",
    timestamp: "3 days ago"
  },
  {
    id: "6",
    status: "drafted" as TicketStatus,
    priority: "p3" as const,
    type: "ux" as const,
    title: "Simplify onboarding wizard",
    summary: "New users are dropping off during the 5-step onboarding process. Consider reducing to 3 steps.",
    component: "onboarding",
    sender: "alex@abnamro.com",
    timestamp: "4 days ago"
  }
];

export default function TicketsListPage() {
  const [, setLocation] = useLocation();
  const [filterStatus, setFilterStatus] = useState<TicketStatus | "all">("all");

  const filteredTickets = filterStatus === "all" 
    ? mockTickets 
    : mockTickets.filter(ticket => ticket.status === filterStatus);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-semibold" data-testid="heading-tickets">Product Requests</h1>
            <Badge variant="secondary" className="text-xs" data-testid="badge-count">
              {mockTickets.length}
            </Badge>
          </div>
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

        {filteredTickets.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No tickets found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredTickets.map((ticket) => (
              <TicketCard key={ticket.id} {...ticket} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
