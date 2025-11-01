import { useRoute, useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import MockWireframe from "@/components/MockWireframe";

// TODO: remove mock functionality
const mockData = {
  "1": {
    id: "1",
    title: "Add export functionality to reports",
    screenshot: "https://placehold.co/600x800/e2e8f0/64748b?text=Original+Report+Page",
    sender: "sarah@nekod.co",
    mockParams: {
      buttons: ["export", "filter", "refresh"],
      inputs: ["dateRange", "format", "columns"],
      has_modal: true,
      labels: {
        export: "Export Data",
        filter: "Apply Filters",
        refresh: "Refresh Report",
        dateRange: "Select Date Range",
        format: "Export Format (CSV/Excel)",
        columns: "Select Columns"
      }
    }
  }
};

export default function MockPreviewPage() {
  const [, params] = useRoute("/mocks/:id");
  const [, setLocation] = useLocation();
  
  // TODO: remove mock functionality
  const mock = mockData[params?.id as keyof typeof mockData];

  if (!mock) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Mock not found</p>
          <Button onClick={() => setLocation("/")} data-testid="button-back-home">
            Back to Tickets
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card">
        <div className="max-w-[1800px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => setLocation(`/tickets/${mock.id}`)}
              data-testid="button-back"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Ticket
            </Button>
            <div>
              <h1 className="text-lg font-semibold" data-testid="text-title">{mock.title}</h1>
              <p className="text-xs text-muted-foreground">From: {mock.sender}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100vh-73px)]">
        <div className="p-8 border-r border-border bg-card/50">
          <div className="mb-4">
            <h2 className="text-xl font-semibold mb-2">User Submission</h2>
            <p className="text-sm text-muted-foreground">Original screenshot from feedback</p>
          </div>
          <div className="flex items-center justify-center">
            <img 
              src={mock.screenshot} 
              alt="User submission" 
              className="max-w-full rounded-lg border border-border shadow-lg"
              data-testid="img-user-screenshot"
            />
          </div>
        </div>

        <div className="p-8 overflow-auto">
          <div className="mb-4">
            <h2 className="text-xl font-semibold mb-2">Generated Mockup</h2>
            <p className="text-sm text-muted-foreground">AI-generated wireframe based on feedback</p>
          </div>
          <MockWireframe params={mock.mockParams} />
        </div>
      </div>
    </div>
  );
}
