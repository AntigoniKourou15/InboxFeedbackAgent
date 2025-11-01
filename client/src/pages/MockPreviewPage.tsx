import { useEffect, useRef, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Ticket } from "@shared/schema";

export default function MockPreviewPage() {
  const [, params] = useRoute("/mocks/:id");
  const [, setLocation] = useLocation();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [mockHtml, setMockHtml] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  
  const ticketId = params?.id;

  const { data: ticket, isLoading: isLoadingTicket } = useQuery<Ticket>({
    queryKey: ["/api/tickets", ticketId],
    enabled: !!ticketId,
  });

  const generateMock = async () => {
    if (!ticketId) return;
    
    setIsGenerating(true);
    try {
      const response = await fetch(`/api/mocks/generate/${ticketId}`, {
        method: "POST",
      });
      
      if (!response.ok) {
        throw new Error("Failed to generate mock");
      }
      
      const html = await response.text();
      setMockHtml(html);
    } catch (error) {
      console.error("Error generating mock:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  // Generate mock on mount
  useEffect(() => {
    if (ticketId && !mockHtml) {
      generateMock();
    }
  }, [ticketId]);

  // Update iframe content when mockHtml changes
  useEffect(() => {
    if (iframeRef.current && mockHtml) {
      const iframeDoc = iframeRef.current.contentDocument;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(mockHtml);
        iframeDoc.close();
      }
    }
  }, [mockHtml]);

  if (isLoadingTicket) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-muted-foreground" />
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

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="border-b border-border bg-card">
        <div className="max-w-[1800px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => setLocation(`/tickets/${ticket.id}`)}
              data-testid="button-back"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Ticket
            </Button>
            <div>
              <h1 className="text-lg font-semibold" data-testid="text-title">{ticket.title}</h1>
              <p className="text-xs text-muted-foreground">From: {ticket.sender}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={generateMock}
            disabled={isGenerating}
            data-testid="button-regenerate"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isGenerating ? 'animate-spin' : ''}`} />
            {isGenerating ? "Generating..." : "Regenerate"}
          </Button>
        </div>
      </div>

      <div className="flex-1 relative">
        {isGenerating && !mockHtml ? (
          <div className="absolute inset-0 flex items-center justify-center bg-background">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
              <p className="text-lg font-medium mb-2">Generating Interactive Mock</p>
              <p className="text-sm text-muted-foreground">
                Creating a production-ready mockup based on product documentation...
              </p>
            </div>
          </div>
        ) : mockHtml ? (
          <iframe
            ref={iframeRef}
            className="w-full h-full border-0"
            title="Interactive Mock"
            sandbox="allow-scripts allow-same-origin"
            data-testid="iframe-mock"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-muted-foreground">No mock generated yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
