import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatusBadge, { type TicketStatus } from "@/components/StatusBadge";
import PriorityIndicator, { type Priority } from "@/components/PriorityIndicator";
import TypeTag, { type TicketType } from "@/components/TypeTag";
import EmailThread from "@/components/EmailThread";
import MetadataPanel from "@/components/MetadataPanel";
import ReplyDialog from "@/components/ReplyDialog";
import type { Ticket, EmailMessage } from "@shared/schema";
import { format } from "date-fns";

export default function TicketDetailPage() {
  const [, params] = useRoute("/tickets/:id");
  const [, setLocation] = useLocation();
  const [replyDialogOpen, setReplyDialogOpen] = useState(false);
  
  const { data: ticket, isLoading: ticketLoading } = useQuery<Ticket>({
    queryKey: ["/api/tickets", params?.id],
    enabled: !!params?.id,
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery<EmailMessage[]>({
    queryKey: ["/api/tickets", params?.id, "messages"],
    enabled: !!params?.id,
  });

  if (ticketLoading || messagesLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Loading ticket...</p>
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Ticket not found</p>
          <Button onClick={() => setLocation("/")} data-testid="button-back-home">
            Back to Tickets
          </Button>
        </div>
      </div>
    );
  }

  const formattedMessages = messages.map(msg => ({
    id: msg.id,
    from: msg.from === "agent" ? "agent" as const : "user" as const,
    sender: msg.sender,
    content: msg.content,
    timestamp: msg.createdAt ? format(new Date(msg.createdAt), "MMM d, HH:mm") : "Unknown"
  }));

  const metadata = [
    { label: "Ticket ID", value: ticket.id.slice(0, 8).toUpperCase() },
    { label: "Component", value: ticket.component },
    { label: "Priority", value: ticket.priority.toUpperCase() },
    { label: "Impact", value: ticket.impact || "Not specified" },
    { label: "Sender", value: ticket.sender },
    { label: "Created", value: ticket.createdAt ? format(new Date(ticket.createdAt), "MMM d, yyyy HH:mm") : "Unknown" }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => setLocation("/")}
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Tickets
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <TypeTag type={ticket.type as TicketType} />
                <StatusBadge status={ticket.status as TicketStatus} />
                <PriorityIndicator priority={ticket.priority as Priority} />
              </div>
              
              <h1 className="text-2xl font-semibold mb-4" data-testid="text-title">
                {ticket.title}
              </h1>

              <div className="bg-card border border-card-border rounded-lg p-6 mb-6">
                <h2 className="text-sm font-medium uppercase tracking-wide mb-3">Summary</h2>
                <p className="text-sm leading-relaxed" data-testid="text-summary">{ticket.summary}</p>
              </div>

              <div className="bg-card border border-card-border rounded-lg p-6 mb-6">
                <h2 className="text-sm font-medium uppercase tracking-wide mb-3">Description</h2>
                <p className="text-sm leading-relaxed whitespace-pre-wrap" data-testid="text-description">
                  {ticket.description}
                </p>
              </div>

              {ticket.screenshot && (
                <div className="bg-card border border-card-border rounded-lg p-6 mb-6">
                  <h2 className="text-sm font-medium uppercase tracking-wide mb-3">Screenshot</h2>
                  <img 
                    src={ticket.screenshot} 
                    alt="User submission" 
                    className="max-w-2xl rounded-lg border border-border"
                    data-testid="img-screenshot"
                  />
                </div>
              )}

              <div className="bg-card border border-card-border rounded-lg p-6">
                <h2 className="text-sm font-medium uppercase tracking-wide mb-4">Suggested Solution</h2>
                <p className="text-sm leading-relaxed" data-testid="text-solution">
                  {ticket.suggestedSolution}
                </p>
              </div>
            </div>

            {formattedMessages.length > 0 && (
              <div className="bg-card border border-card-border rounded-lg p-6">
                <h2 className="text-sm font-medium uppercase tracking-wide mb-4">Conversation</h2>
                <EmailThread messages={formattedMessages} />
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <MetadataPanel
              metadata={metadata}
              ticketId={ticket.id}
              onViewMock={() => setLocation(`/mocks/${ticket.id}`)}
              onReply={() => setReplyDialogOpen(true)}
            />
          </div>
        </div>
      </div>

      <ReplyDialog
        open={replyDialogOpen}
        onOpenChange={setReplyDialogOpen}
        ticketId={ticket.id}
        senderEmail={ticket.sender}
      />
    </div>
  );
}
