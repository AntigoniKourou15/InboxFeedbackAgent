import { useRoute, useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/StatusBadge";
import PriorityIndicator from "@/components/PriorityIndicator";
import TypeTag from "@/components/TypeTag";
import EmailThread from "@/components/EmailThread";
import MetadataPanel from "@/components/MetadataPanel";

// TODO: remove mock functionality
const mockTicketData = {
  "1": {
    id: "1",
    status: "clarifying" as const,
    priority: "p1" as const,
    type: "feature" as const,
    title: "Add export functionality to reports",
    summary: "Users need to export report data to CSV and Excel formats for offline analysis and sharing with stakeholders.",
    description: "Multiple users have requested the ability to export report data. This would help them perform offline analysis, create presentations, and share data with stakeholders who don't have system access.\n\nThe feature should support both CSV and Excel formats, with options to customize which columns are included in the export.",
    component: "reports",
    sender: "sarah@nekod.co",
    timestamp: "Nov 1, 2025 14:30",
    impact: "High - affects 80% of users who regularly generate reports",
    suggestedSolution: "Add an 'Export' button to the reports page with a dropdown to select format (CSV/Excel). Allow users to select which columns to include before exporting.",
    screenshot: "https://placehold.co/800x600/e2e8f0/64748b?text=Report+Export+Screenshot",
    messages: [
      {
        id: "1",
        from: "user" as const,
        sender: "sarah@nekod.co",
        content: "We need to add CSV export to the reports page. Users are asking for this constantly.",
        timestamp: "Nov 1, 14:30"
      },
      {
        id: "2",
        from: "agent" as const,
        sender: "Feedback Agent",
        content: "Thanks for the feedback! I've classified this as a P1 feature request for the reports component.\n\nTo better understand the requirement: Should the export include all report data or allow users to select specific columns?",
        timestamp: "Nov 1, 14:32"
      }
    ]
  }
};

export default function TicketDetailPage() {
  const [, params] = useRoute("/tickets/:id");
  const [, setLocation] = useLocation();
  
  // TODO: remove mock functionality
  const ticket = mockTicketData[params?.id as keyof typeof mockTicketData];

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

  const metadata = [
    { label: "Ticket ID", value: `T-240${ticket.id}` },
    { label: "Component", value: ticket.component },
    { label: "Priority", value: ticket.priority.toUpperCase() },
    { label: "Impact", value: ticket.impact },
    { label: "Sender", value: ticket.sender },
    { label: "Created", value: ticket.timestamp }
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
                <TypeTag type={ticket.type} />
                <StatusBadge status={ticket.status} />
                <PriorityIndicator priority={ticket.priority} />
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

            <div className="bg-card border border-card-border rounded-lg p-6">
              <h2 className="text-sm font-medium uppercase tracking-wide mb-4">Conversation</h2>
              <EmailThread messages={ticket.messages} />
            </div>
          </div>

          <div className="lg:col-span-1">
            <MetadataPanel
              metadata={metadata}
              ticketId={ticket.id}
              onViewMock={() => setLocation(`/mocks/${ticket.id}`)}
              onReply={() => console.log('Reply clicked')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
