import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Plus } from "lucide-react";

export default function DocumentationPage() {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [url, setUrl] = useState("");

  const addDocMutation = useMutation({
    mutationFn: async (data: { content?: string; title?: string; url?: string }) => {
      const response = await fetch("/api/documentation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: "Failed to add documentation" }));
        throw new Error(error.error || "Failed to add documentation");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Documentation added to Hyperspell successfully",
      });
      setTitle("");
      setContent("");
      setUrl("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add documentation",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !url.trim()) {
      toast({
        title: "Error",
        description: "Either documentation content or URL is required",
        variant: "destructive",
      });
      return;
    }
    addDocMutation.mutate({ 
      content: content || undefined, 
      title: title || undefined,
      url: url || undefined 
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="w-6 h-6 text-primary" />
              <h1 className="text-lg font-semibold">Product Documentation</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Add Product Documentation</CardTitle>
              <CardDescription>
                Add documentation about your product to help the AI provide better feedback classification and mock generation.
                You can paste content directly or provide a URL to fetch documentation from external sources.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="doc-title">Title (optional)</Label>
                  <Input
                    id="doc-title"
                    data-testid="input-doc-title"
                    placeholder="e.g., User Authentication Flow"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="doc-url">Documentation URL (optional)</Label>
                  <Input
                    id="doc-url"
                    data-testid="input-doc-url"
                    type="url"
                    placeholder="e.g., https://docs.yourproduct.com/features/export"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">
                    Provide a link to <strong>public</strong> documentation - the content will be fetched and indexed automatically.
                    Only HTTPS URLs to public documentation are accepted for security reasons.
                  </p>
                </div>

                <div className="relative flex items-center gap-2 py-2">
                  <div className="flex-1 border-t" />
                  <span className="text-xs text-muted-foreground">OR</span>
                  <div className="flex-1 border-t" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="doc-content">Documentation Content (optional)</Label>
                  <Textarea
                    id="doc-content"
                    data-testid="input-doc-content"
                    placeholder="Paste your product documentation here. This could be feature descriptions, design guidelines, API documentation, user guides, or any other information that would help classify feedback and generate mocks..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={10}
                    className="resize-none font-mono text-sm"
                  />
                  <p className="text-sm text-muted-foreground">
                    Provide either a URL or paste content directly (or both for additional context).
                  </p>
                </div>

                <Button
                  type="submit"
                  data-testid="button-add-doc"
                  disabled={addDocMutation.isPending}
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {addDocMutation.isPending ? "Adding..." : "Add Documentation"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="mt-8 p-6 border rounded-lg bg-muted/50">
            <h3 className="font-semibold mb-3">What to document:</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>Feature descriptions and user flows</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>Design guidelines and UI/UX patterns</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>Known limitations or edge cases</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>Component library and design system details</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>User personas and common use cases</span>
              </li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
