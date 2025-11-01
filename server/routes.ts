import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import { insertProductSettingsSchema } from "@shared/schema";
import path from "path";
import fs from "fs";
import { classifyAndGenerateMock } from "./classify";
import { getUncachableAgentMailClient } from "./agentmail";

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

  // AgentMail Webhook Endpoint
  app.post("/api/webhooks/agentmail", async (req, res) => {
    try {
      console.log("Received AgentMail webhook:", JSON.stringify(req.body, null, 2));
      
      const { from, text, html, subject, attachments, inbox_id, message_id, thread_id } = req.body;
      
      if (!from || (!text && !html && !subject)) {
        return res.status(400).json({ error: "Missing required fields (from, and at least one of: text, html, subject)" });
      }

      // Extract screenshot URL if present
      let screenshotUrl: string | undefined;
      if (attachments && attachments.length > 0) {
        const imageAttachment = attachments.find((att: any) => 
          att.content_type?.startsWith('image/')
        );
        if (imageAttachment) {
          screenshotUrl = imageAttachment.url;
        }
      }

      // Classify the feedback using AI
      const ticketData = await classifyAndGenerateMock(
        text || html || subject || "",
        from,
        screenshotUrl
      );

      // Create the ticket with required fields
      const ticket = await storage.createTicket({
        type: ticketData.type || "feature",
        title: ticketData.title || "User Feedback",
        summary: ticketData.summary || text?.substring(0, 200) || "",
        description: ticketData.description,
        priority: ticketData.priority || "p2",
        component: ticketData.component || "unknown",
        suggestedSolution: ticketData.suggestedSolution,
        impact: ticketData.impact,
        mockParams: ticketData.mockParams,
        nextQuestion: ticketData.nextQuestion,
        status: ticketData.status || "drafted",
        sender: from,
        screenshot: screenshotUrl,
      });

      // Store the incoming email message
      await storage.createEmailMessage({
        ticketId: ticket.id,
        from: from,
        sender: from,
        content: text || html || subject || "",
      });

      console.log(`Created ticket ${ticket.id} with status: ${ticket.status}`);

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

View your ticket: ${process.env.REPLIT_DEV_DOMAIN || 'http://localhost:5000'}/tickets/${ticket.id}`;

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

          console.log(`Sent clarifying question for ticket ${ticket.id}`);
        } catch (emailError) {
          console.error("Failed to send reply email:", emailError);
          // Don't fail the webhook - ticket was still created
        }
      }

      res.status(200).json({ 
        success: true, 
        ticketId: ticket.id,
        status: ticket.status 
      });
    } catch (error) {
      console.error("Webhook processing error:", error);
      res.status(500).json({ error: "Failed to process webhook" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
