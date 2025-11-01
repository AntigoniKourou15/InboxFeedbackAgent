import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Reply } from "lucide-react";

interface MetadataItem {
  label: string;
  value: string;
}

interface MetadataPanelProps {
  metadata: MetadataItem[];
  ticketId: string;
  onViewMock?: () => void;
  onReply?: () => void;
}

export default function MetadataPanel({ metadata, ticketId, onViewMock, onReply }: MetadataPanelProps) {
  return (
    <Card className="p-6" data-testid="metadata-panel">
      <h3 className="text-sm font-medium uppercase tracking-wide mb-4">Details</h3>
      
      <div className="space-y-4 mb-6">
        {metadata.map((item, index) => (
          <div key={index} data-testid={`metadata-${item.label.toLowerCase().replace(/\s+/g, '-')}`}>
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-1">
              {item.label}
            </div>
            <div className="text-sm">{item.value}</div>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <Button 
          className="w-full" 
          variant="default"
          onClick={onViewMock}
          data-testid="button-view-mock"
        >
          <ExternalLink className="w-4 h-4 mr-2" />
          View Mock
        </Button>
        <Button 
          className="w-full" 
          variant="outline"
          onClick={onReply}
          data-testid="button-reply"
        >
          <Reply className="w-4 h-4 mr-2" />
          Reply
        </Button>
      </div>
    </Card>
  );
}
