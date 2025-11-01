import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import { insertProductSettingsSchema } from "@shared/schema";
import path from "path";
import fs from "fs";
import { classifyAndGenerateMock } from "./classify";
import { getUncachableAgentMailClient } from "./agentmail";
import { addProductDocumentation } from "./hyperspell";

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed'));
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Product Settings Routes
  app.get("/api/product-settings", async (req, res) => {
    try {
      const settings = await storage.getProductSettings();
      res.json(settings || null);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch product settings" });
    }
  });

  app.post("/api/product-settings", async (req, res) => {
    try {
      const validated = insertProductSettingsSchema.parse(req.body);
      const settings = await storage.updateProductSettings(validated);
      res.json(settings);
    } catch (error) {
      res.status(400).json({ error: "Invalid product settings data" });
    }
  });

  app.post("/api/upload-reference", upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }
      const fileUrl = `/uploads/${req.file.filename}`;
      res.json({ url: fileUrl });
    } catch (error) {
      res.status(500).json({ error: "Failed to upload file" });
    }
  });

  // Tickets Routes
  app.get("/api/tickets", async (req, res) => {
    try {
      const tickets = await storage.getTickets();
      res.json(tickets);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tickets" });
    }
  });

  app.get("/api/tickets/:id", async (req, res) => {
    try {
      const ticket = await storage.getTicket(req.params.id);
      if (!ticket) {
        return res.status(404).json({ error: "Ticket not found" });
      }
      res.json(ticket);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch ticket" });
    }
  });

  app.get("/api/tickets/:id/messages", async (req, res) => {
    try {
      const messages = await storage.getEmailMessagesByTicket(req.params.id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  app.post("/api/tickets/:id/reply", async (req, res) => {
    try {
      const ticketId = req.params.id;
      const { content } = req.body;

      if (!content || typeof content !== 'string' || !content.trim()) {
        return res.status(400).json({ error: "Reply content is required" });
      }

      // Get the ticket to retrieve inbox_id and message_id
      const ticket = await storage.getTicket(ticketId);
      if (!ticket) {
        return res.status(404).json({ error: "Ticket not found" });
      }

      if (!ticket.inboxId || !ticket.messageId) {
        return res.status(400).json({ 
          error: "Cannot reply to this ticket - missing inbox or message information" 
        });
      }

      // Send reply via AgentMail
      const agentmail = await getUncachableAgentMailClient();
      await agentmail.inboxes.messages.reply(
        ticket.inboxId,
        ticket.messageId,
        { text: content.trim() }
      );

      // Store the agent's reply in the conversation
      await storage.createEmailMessage({
        ticketId: ticket.id,
        from: "agent",
        sender: "agent",
        content: content.trim(),
      });

      console.log(`✓ Sent reply for ticket ${ticket.id}`);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to send reply:", error);
      res.status(500).json({ error: "Failed to send reply" });
    }
  });

  // AgentMail Webhook Endpoint
  // Documentation Management Routes
  app.post("/api/documentation", async (req, res) => {
    try {
      const { content, title } = req.body;
      
      if (!content || typeof content !== 'string') {
        return res.status(400).json({ error: "Content is required" });
      }

      await addProductDocumentation(content, title);
      
      res.json({ 
        success: true, 
        message: "Documentation added successfully" 
      });
    } catch (error) {
      console.error("Error adding documentation:", error);
      res.status(500).json({ error: "Failed to add documentation" });
    }
  });

  app.post("/api/webhooks/agentmail", async (req, res) => {
    try {
      // Log webhook received without sensitive data
      console.log("AgentMail webhook received:", {
        event_type: req.body.event_type,
        has_message: !!req.body.message,
        message_id: req.body.message?.message_id
      });
      
      // AgentMail wraps the email data in a "message" object
      const message = req.body.message;
      
      if (!message) {
        console.error("No message object in webhook payload");
        return res.status(400).json({ error: "Missing message object in webhook payload" });
      }

      const { from, preview, text, html, subject, attachments, inbox_id, message_id, thread_id } = message;
      
      // Normalize 'from' field - can be string or object {email, name}
      let senderEmail: string;
      if (typeof from === 'string') {
        senderEmail = from;
      } else if (from && typeof from === 'object' && 'email' in from) {
        senderEmail = from.email;
      } else {
        console.error("Invalid or missing from field in message");
        return res.status(400).json({ error: "Missing or invalid 'from' field" });
      }

      // Extract content - fallback chain: preview → text → html → subject
      const emailContent = preview || text || html || subject || "";
      
      if (!emailContent) {
        console.error("No content found in message");
        return res.status(400).json({ error: "Missing email content" });
      }

      console.log(`Processing email from: ${senderEmail}, subject: ${subject || 'none'}, thread: ${thread_id}`);

      // Check if this is a reply to an existing thread
      let ticket = thread_id ? await storage.getTicketByThreadId(thread_id) : undefined;

      if (ticket) {
        // This is a reply to an existing ticket
        console.log(`Reply to existing ticket ${ticket.id}`);

        // Update ticket with latest message metadata for future replies
        await storage.updateTicket(ticket.id, {
          inboxId: inbox_id,
          messageId: message_id,
        });

        // Store the incoming reply
        await storage.createEmailMessage({
          ticketId: ticket.id,
          from: senderEmail,
          sender: senderEmail,
          content: emailContent,
        });

        // Parse user response and update ticket status
        const contentUpper = emailContent.trim().toUpperCase();
        let newStatus = ticket.status;
        let shouldReply = false;
        let replyText = "";

        if (contentUpper.startsWith("YES")) {
          // User confirmed - mark as confirmed
          newStatus = "confirmed";
          await storage.updateTicket(ticket.id, { status: "confirmed" });
          console.log(`✓ Ticket ${ticket.id} confirmed by user`);
          
          shouldReply = true;
          replyText = `Great! I've marked ticket #${ticket.id.slice(0, 8)} as confirmed. We'll work on implementing this feedback.

View your ticket: https://inbox-feedback-agent.replit.app/tickets/${ticket.id}`;
        } else if (contentUpper.startsWith("NO") || contentUpper.includes("NOT THIS")) {
          // User rejected - close the ticket
          newStatus = "closed";
          await storage.updateTicket(ticket.id, { status: "closed" });
          console.log(`✓ Ticket ${ticket.id} closed by user`);
          
          shouldReply = true;
          replyText = `Understood. I've closed ticket #${ticket.id.slice(0, 8)}. Feel free to send more feedback anytime!`;
        } else if (contentUpper.startsWith("CHANGE:") || contentUpper.includes("CHANGE:")) {
          // User wants modifications - keep as clarifying and acknowledge
          console.log(`User requested changes for ticket ${ticket.id}`);
          
          shouldReply = true;
          replyText = `Thanks for the clarification! I've added your notes to ticket #${ticket.id.slice(0, 8)}. We'll incorporate these changes.

View your ticket: https://inbox-feedback-agent.replit.app/tickets/${ticket.id}`;
        } else {
          // General reply - just add to conversation
          console.log(`Added reply to ticket ${ticket.id}`);
        }

        // Send reply if needed
        if (shouldReply) {
          try {
            const agentmail = await getUncachableAgentMailClient();
            await agentmail.inboxes.messages.reply(inbox_id, message_id, { text: replyText });
            
            // Store agent's reply
            await storage.createEmailMessage({
              ticketId: ticket.id,
              from: "agent",
              sender: "agent",
              content: replyText,
            });
            
            console.log(`✓ Sent acknowledgment for ticket ${ticket.id}`);
          } catch (emailError) {
            console.error("Failed to send reply:", emailError);
          }
        }

        res.status(200).json({ 
          success: true, 
          ticketId: ticket.id,
          status: newStatus,
          isReply: true
        });
      } else {
        // New ticket - classify and create
        console.log("Creating new ticket");

        // Handle attachments
        let screenshotUrl: string | undefined;
        if (attachments && attachments.length > 0) {
          const imageAttachment = attachments.find((att: any) => 
            att.content_type?.startsWith('image/')
          );
          if (imageAttachment) {
            console.log(`Note: Email has ${attachments.length} attachment(s) including image: ${imageAttachment.filename}`);
          }
        }

        // Classify the feedback using AI
        console.log("Classifying feedback with AI...");
        const ticketData = await classifyAndGenerateMock(
          emailContent,
          senderEmail,
          screenshotUrl
        );

        console.log("AI classification complete:", {
          type: ticketData.type,
          priority: ticketData.priority,
          component: ticketData.component
        });

        // Create the ticket with thread_id, inbox_id, and message_id
        ticket = await storage.createTicket({
          type: ticketData.type || "feature",
          title: ticketData.title || subject || "User Feedback",
          summary: ticketData.summary || emailContent.substring(0, 200),
          description: ticketData.description,
          priority: ticketData.priority || "p2",
          component: ticketData.component || "unknown",
          suggestedSolution: ticketData.suggestedSolution,
          impact: ticketData.impact,
          mockParams: ticketData.mockParams,
          nextQuestion: ticketData.nextQuestion,
          status: ticketData.status || "drafted",
          sender: senderEmail,
          screenshot: screenshotUrl,
          threadId: thread_id,
          inboxId: inbox_id,
          messageId: message_id,
        });

        // Store the incoming email message
        await storage.createEmailMessage({
          ticketId: ticket.id,
          from: senderEmail,
          sender: senderEmail,
          content: emailContent,
        });

        console.log(`✓ Created ticket ${ticket.id} with status: ${ticket.status}`);

        // If there's a clarifying question, send it back via AgentMail
        if (ticket.nextQuestion) {
          try {
            const agentmail = await getUncachableAgentMailClient();
            
            const replyText = `Thanks for your feedback! I've created ticket #${ticket.id.slice(0, 8)} to track this.

${ticket.nextQuestion}

You can reply with:
- YES to confirm
- CHANGE: [your modifications]
- NOT THIS to cancel

View your ticket: https://inbox-feedback-agent.replit.app/tickets/${ticket.id}`;

            console.log("Sending reply via AgentMail...");
            await agentmail.inboxes.messages.reply(
              inbox_id,
              message_id,
              {
                text: replyText,
              }
            );

            // Store the agent's reply
            await storage.createEmailMessage({
              ticketId: ticket.id,
              from: "agent",
              sender: "agent",
              content: replyText,
            });

            console.log(`✓ Sent clarifying question for ticket ${ticket.id}`);
          } catch (emailError) {
            console.error("Failed to send reply email:", emailError);
            // Don't fail the webhook - ticket was still created
          }
        }

        res.status(200).json({ 
          success: true, 
          ticketId: ticket.id,
          status: ticket.status,
          isReply: false
        });
      }
    } catch (error) {
      console.error("Webhook processing error:", error);
      if (error instanceof Error) {
        console.error("Error details:", error.message);
        console.error("Stack trace:", error.stack);
      }
      res.status(500).json({ error: "Failed to process webhook" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
