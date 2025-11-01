import { useEffect, useRef, useState, useCallback } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Ticket } from "@shared/schema";

export default function MockPreviewPage() {
  const [, params] = useRoute("/mocks/:id");
  const [, setLocation] = useLocation();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [mockHtml, setMockHtml] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const hasGeneratedRef = useRef<string | null>(null);
  const { toast } = useToast();
  
  const ticketId = params?.id;

  const { data: ticket, isLoading: isLoadingTicket } = useQuery<Ticket>({
    queryKey: ["/api/tickets", ticketId],
    enabled: !!ticketId,
  });

  const generateMock = useCallback(async () => {
    if (!ticketId) {
      console.log("No ticket ID available");
      return;
    }
    
    console.log("Starting mock generation for ticket:", ticketId);
    setIsGenerating(true);
    try {
      const response = await fetch(`/api/mocks/generate/${ticketId}`, {
        method: "POST",
      });
      
      console.log("Mock generation response status:", response.status);
      
      if (!response.ok) {
        const error = await response.text();
        console.error("Mock generation failed:", error);
        throw new Error("Failed to generate mock");
      }
      
      const html = await response.text();
      console.log("Received HTML, length:", html.length);
      setMockHtml(html);
      toast({
        title: "Mock Generated",
        description: "Interactive mockup has been created successfully.",
      });
    } catch (error) {
      console.error("Error generating mock:", error);
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate mock",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  }, [ticketId, toast]);

  // Generate mock when ticket is loaded (only once per ticket)
  useEffect(() => {
    if (ticket && !mockHtml && !isGenerating && hasGeneratedRef.current !== ticket.id) {
      console.log("Ticket loaded, generating mock:", ticket.id);
      hasGeneratedRef.current = ticket.id;
      generateMock();
    }
  }, [ticket, mockHtml, isGenerating, generateMock]);
  
  // Reset when ticket changes
  useEffect(() => {
    if (ticketId && hasGeneratedRef.current !== ticketId) {
      setMockHtml("");
      hasGeneratedRef.current = null;
    }
  }, [ticketId]);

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
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <div className="border-b border-border bg-card flex-shrink-0">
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
            srcDoc={mockHtml}
            className="w-full h-full border-0"
            title="Interactive Mock"
            sandbox="allow-scripts"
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
