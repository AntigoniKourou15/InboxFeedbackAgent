import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface MockParams {
  buttons: string[];
  inputs: string[];
  has_modal: boolean;
  labels: Record<string, string>;
}

interface MockWireframeProps {
  params: MockParams;
}

export default function MockWireframe({ params }: MockWireframeProps) {
  return (
    <div className="border-2 border-dashed border-border rounded-lg p-8 bg-card" data-testid="mock-wireframe">
      <div className="space-y-6">
        <div className="border-b border-border pb-4">
          <div className="h-6 w-48 bg-muted rounded mb-2" />
          <div className="h-4 w-64 bg-muted/50 rounded" />
        </div>

        {params.inputs.length > 0 && (
          <div className="space-y-4">
            {params.inputs.map((inputLabel, index) => (
              <div key={index}>
                <label className="text-sm font-medium mb-2 block">
                  {params.labels[inputLabel] || inputLabel}
                </label>
                <Input placeholder={inputLabel} disabled data-testid={`input-${index}`} />
              </div>
            ))}
          </div>
        )}

        {params.buttons.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {params.buttons.map((buttonLabel, index) => (
              <Button 
                key={index} 
                variant={index === 0 ? "default" : "outline"}
                data-testid={`button-${index}`}
              >
                {params.labels[buttonLabel] || buttonLabel}
              </Button>
            ))}
          </div>
        )}

        {params.has_modal && (
          <div className="border border-border rounded-lg p-4 bg-background/50">
            <div className="text-sm font-medium mb-2">Modal Preview</div>
            <div className="h-20 bg-muted/30 rounded" />
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-border">
          <div className="grid grid-cols-3 gap-4">
            <div className="h-24 bg-muted/30 rounded" />
            <div className="h-24 bg-muted/30 rounded" />
            <div className="h-24 bg-muted/30 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}
