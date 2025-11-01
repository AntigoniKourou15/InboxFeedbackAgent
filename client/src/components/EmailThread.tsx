import { Mail, Bot } from "lucide-react";

interface EmailMessage {
  id: string;
  from: "user" | "agent";
  sender: string;
  content: string;
  timestamp: string;
}

interface EmailThreadProps {
  messages: EmailMessage[];
}

export default function EmailThread({ messages }: EmailThreadProps) {
  return (
    <div className="space-y-4" data-testid="email-thread">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`p-4 rounded-lg ${
            message.from === "user" 
              ? "bg-card border border-card-border" 
              : "bg-accent/50 border border-accent"
          }`}
          data-testid={`message-${message.id}`}
        >
          <div className="flex items-center gap-2 mb-2">
            {message.from === "user" ? (
              <Mail className="w-4 h-4 text-muted-foreground" />
            ) : (
              <Bot className="w-4 h-4 text-primary" />
            )}
            <span className="text-sm font-medium">{message.sender}</span>
            <span className="text-xs text-muted-foreground ml-auto">{message.timestamp}</span>
          </div>
          <p className="text-sm leading-relaxed whitespace-pre-wrap" data-testid={`message-content-${message.id}`}>
            {message.content}
          </p>
        </div>
      ))}
    </div>
  );
}
