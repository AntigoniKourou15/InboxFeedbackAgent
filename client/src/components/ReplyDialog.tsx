import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Send } from "lucide-react";

interface ReplyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticketId: string;
  senderEmail: string;
}

export default function ReplyDialog({ open, onOpenChange, ticketId, senderEmail }: ReplyDialogProps) {
  const [message, setMessage] = useState("");
  const { toast } = useToast();

  const replyMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", `/api/tickets/${ticketId}/reply`, { content });
    },
    onSuccess: () => {
      toast({
        title: "Reply sent",
        description: `Your message has been sent to ${senderEmail}`,
      });
      
      // Invalidate the messages query to refresh the conversation
      queryClient.invalidateQueries({ queryKey: ["/api/tickets", ticketId, "messages"] });
      
      setMessage("");
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: "Failed to send reply",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    },
  });

  const handleSend = () => {
    if (!message.trim()) {
      toast({
        title: "Empty message",
        description: "Please enter a message before sending",
        variant: "destructive",
      });
      return;
    }
    replyMutation.mutate(message);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Reply to feedback</DialogTitle>
          <DialogDescription>
            Send a reply to {senderEmail} via email
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <Textarea
            placeholder="Type your reply here..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="min-h-[200px] resize-none"
            data-testid="textarea-reply-message"
          />
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={replyMutation.isPending}
            data-testid="button-cancel-reply"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSend}
            disabled={replyMutation.isPending}
            data-testid="button-send-reply"
          >
            <Send className="w-4 h-4 mr-2" />
            {replyMutation.isPending ? "Sending..." : "Send Reply"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
