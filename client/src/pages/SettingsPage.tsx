import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Upload, X, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import type { ProductSettings } from "@shared/schema";

export default function SettingsPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [designNotes, setDesignNotes] = useState("");
  const [referenceImages, setReferenceImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const { data: settings, isLoading } = useQuery<ProductSettings | null>({
    queryKey: ["/api/product-settings"],
  });

  useEffect(() => {
    if (settings) {
      setProductName(settings.productName);
      setProductDescription(settings.productDescription || "");
      setDesignNotes(settings.designNotes || "");
      setReferenceImages(settings.referenceImages || []);
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/product-settings", {
        method: "POST",
        body: JSON.stringify({
          productName,
          productDescription,
          designNotes,
          referenceImages,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) throw new Error("Failed to save");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/product-settings"] });
      toast({
        title: "Settings saved",
        description: "Product settings have been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save product settings.",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      const uploadedUrls: string[] = [];
      
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append('image', file);

        const response = await fetch('/api/upload-reference', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) throw new Error('Upload failed');
        
        const data = await response.json();
        uploadedUrls.push(data.url);
      }

      setReferenceImages([...referenceImages, ...uploadedUrls]);
      toast({
        title: "Upload successful",
        description: `${uploadedUrls.length} image(s) uploaded.`,
      });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload images. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeImage = (index: number) => {
    setReferenceImages(referenceImages.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!productName.trim()) {
      toast({
        title: "Validation error",
        description: "Product name is required.",
        variant: "destructive",
      });
      return;
    }
    saveMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => setLocation("/")}
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Product Requests
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-semibold mb-2" data-testid="heading-settings">
            Product Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Configure your product context to help AI generate accurate mockups that match your design.
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-sm font-medium uppercase tracking-wide mb-4">
                Product Information
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label htmlFor="productName" className="text-sm font-medium mb-2 block">
                    Product Name *
                  </label>
                  <Input
                    id="productName"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="e.g., AgentMail"
                    data-testid="input-product-name"
                  />
                </div>

                <div>
                  <label htmlFor="productDescription" className="text-sm font-medium mb-2 block">
                    Product Description
                  </label>
                  <Textarea
                    id="productDescription"
                    value={productDescription}
                    onChange={(e) => setProductDescription(e.target.value)}
                    placeholder="Brief description of your product and its purpose..."
                    rows={3}
                    data-testid="input-product-description"
                  />
                </div>

                <div>
                  <label htmlFor="designNotes" className="text-sm font-medium mb-2 block">
                    Design Notes
                  </label>
                  <Textarea
                    id="designNotes"
                    value={designNotes}
                    onChange={(e) => setDesignNotes(e.target.value)}
                    placeholder="Key design patterns, color schemes, component styles, etc..."
                    rows={4}
                    data-testid="input-design-notes"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Describe your design system to help AI match your product's look and feel.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-sm font-medium uppercase tracking-wide mb-4">
                Reference Images
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                Upload screenshots of your product to train the AI on your design style.
                Include key pages, components, and UI patterns.
              </p>

              <div className="mb-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                  data-testid="input-file-upload"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  data-testid="button-upload-images"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Images
                    </>
                  )}
                </Button>
              </div>

              {referenceImages.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {referenceImages.map((url, index) => (
                    <div
                      key={index}
                      className="relative group rounded-lg overflow-hidden border border-border"
                      data-testid={`image-preview-${index}`}
                    >
                      <img
                        src={url}
                        alt={`Reference ${index + 1}`}
                        className="w-full h-40 object-cover"
                      />
                      <button
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 p-1.5 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        data-testid={`button-remove-image-${index}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border border-dashed border-border rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    No reference images uploaded yet
                  </p>
                </div>
              )}
            </Card>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setLocation("/")}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={saveMutation.isPending}
                data-testid="button-save"
              >
                {saveMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Settings"
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
