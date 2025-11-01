import { 
  type User, 
  type InsertUser,
  type ProductSettings,
  type InsertProductSettings,
  type Ticket,
  type InsertTicket,
  type EmailMessage,
  type InsertEmailMessage
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getProductSettings(): Promise<ProductSettings | undefined>;
  updateProductSettings(settings: InsertProductSettings): Promise<ProductSettings>;
  
  getTickets(): Promise<Ticket[]>;
  getTicket(id: string): Promise<Ticket | undefined>;
  getTicketByThreadId(threadId: string): Promise<Ticket | undefined>;
  createTicket(ticket: InsertTicket): Promise<Ticket>;
  updateTicket(id: string, ticket: Partial<InsertTicket>): Promise<Ticket | undefined>;
  
  getEmailMessagesByTicket(ticketId: string): Promise<EmailMessage[]>;
  createEmailMessage(message: InsertEmailMessage): Promise<EmailMessage>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private productSettings: ProductSettings | undefined;
  private tickets: Map<string, Ticket>;
  private emailMessages: Map<string, EmailMessage>;

  constructor() {
    this.users = new Map();
    this.productSettings = undefined;
    this.tickets = new Map();
    this.emailMessages = new Map();
    
    // Add mock ticket for preview
    this.initializeMockData();
  }

  private initializeMockData() {
    const mockTicketId = "mock-ticket-001";
    const now = new Date();
    
    const mockTicket: Ticket = {
      id: mockTicketId,
      type: "feature",
      title: "Add dark mode support to dashboard",
      summary: "Users want the ability to switch between light and dark themes in the dashboard for better viewing comfort during different times of day.",
      description: "Many early adopters have requested a dark mode option. They mention eye strain when using the dashboard at night and would like a toggle in the settings to switch between light and dark themes. The dark mode should apply consistently across all pages and components.",
      priority: "p2",
      component: "UI/Design",
      suggestedSolution: "Implement a theme toggle in the user settings menu. Use CSS variables for colors and create a dark theme variant. Store the user's preference in localStorage for persistence across sessions.",
      impact: "High user satisfaction improvement. Approximately 60% of early adopters mentioned preferring dark interfaces. This would reduce eye strain and improve accessibility.",
      mockParams: {
        buttons: ["Toggle Dark Mode", "Save Preferences"],
        inputs: ["Theme Selection"],
        modals: ["Settings Panel"],
        labels: ["Appearance", "Theme", "Auto-switch at sunset"]
      },
      nextQuestion: "Would you like the dark mode to switch automatically based on time of day, or should it be a manual toggle only?",
      status: "clarifying",
      sender: "sarah.chen@example.com",
      screenshot: null,
      threadId: "mock-thread-001",
      inboxId: "mock-inbox-001",
      messageId: "mock-msg-001",
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2 hours ago
      updatedAt: new Date(now.getTime() - 30 * 60 * 1000), // 30 minutes ago
    };
    
    this.tickets.set(mockTicketId, mockTicket);
    
    // Add mock email messages for the conversation
    const mockMessage1: EmailMessage = {
      id: "msg-001",
      ticketId: mockTicketId,
      from: "sarah.chen@example.com",
      sender: "sarah.chen@example.com",
      content: "Hi! I love using the dashboard but I often work late at night and the bright interface is hard on my eyes. Would it be possible to add a dark mode? I've seen this in other productivity tools and it makes a huge difference for evening work sessions.",
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
    };
    
    const mockMessage2: EmailMessage = {
      id: "msg-002",
      ticketId: mockTicketId,
      from: "agent",
      sender: "agent",
      content: `Thanks for your feedback! I've created ticket #${mockTicketId.slice(0, 8)} to track this.

Would you like the dark mode to switch automatically based on time of day, or should it be a manual toggle only?

You can reply with:
- YES to confirm
- CHANGE: [your modifications]
- NOT THIS to cancel

View your ticket: https://inbox-feedback-agent.replit.app/tickets/${mockTicketId}`,
      createdAt: new Date(now.getTime() - 1.5 * 60 * 60 * 1000),
    };
    
    this.emailMessages.set("msg-001", mockMessage1);
    this.emailMessages.set("msg-002", mockMessage2);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getProductSettings(): Promise<ProductSettings | undefined> {
    return this.productSettings;
  }

  async updateProductSettings(settings: InsertProductSettings): Promise<ProductSettings> {
    const id = this.productSettings?.id || randomUUID();
    const productSettings: ProductSettings = {
      id,
      productName: settings.productName,
      productDescription: settings.productDescription ?? null,
      referenceImages: settings.referenceImages ?? [],
      designNotes: settings.designNotes ?? null,
      updatedAt: new Date(),
    };
    this.productSettings = productSettings;
    return productSettings;
  }

  async getTickets(): Promise<Ticket[]> {
    return Array.from(this.tickets.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getTicket(id: string): Promise<Ticket | undefined> {
    return this.tickets.get(id);
  }

  async getTicketByThreadId(threadId: string): Promise<Ticket | undefined> {
    return Array.from(this.tickets.values()).find(
      (ticket) => ticket.threadId === threadId
    );
  }

  async createTicket(insertTicket: InsertTicket): Promise<Ticket> {
    const id = randomUUID();
    const ticket: Ticket = {
      id,
      type: insertTicket.type,
      title: insertTicket.title,
      summary: insertTicket.summary,
      description: insertTicket.description ?? null,
      priority: insertTicket.priority,
      component: insertTicket.component,
      suggestedSolution: insertTicket.suggestedSolution ?? null,
      impact: insertTicket.impact ?? null,
      mockParams: insertTicket.mockParams ?? null,
      nextQuestion: insertTicket.nextQuestion ?? null,
      status: insertTicket.status ?? "drafted",
      sender: insertTicket.sender,
      screenshot: insertTicket.screenshot ?? null,
      threadId: insertTicket.threadId ?? null,
      inboxId: insertTicket.inboxId ?? null,
      messageId: insertTicket.messageId ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.tickets.set(id, ticket);
    return ticket;
  }

  async updateTicket(id: string, updates: Partial<InsertTicket>): Promise<Ticket | undefined> {
    const ticket = this.tickets.get(id);
    if (!ticket) return undefined;
    
    const updatedTicket: Ticket = {
      ...ticket,
      ...updates,
      updatedAt: new Date(),
    };
    this.tickets.set(id, updatedTicket);
    return updatedTicket;
  }

  async getEmailMessagesByTicket(ticketId: string): Promise<EmailMessage[]> {
    return Array.from(this.emailMessages.values())
      .filter(msg => msg.ticketId === ticketId)
      .sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
  }

  async createEmailMessage(insertMessage: InsertEmailMessage): Promise<EmailMessage> {
    const id = randomUUID();
    const message: EmailMessage = {
      ...insertMessage,
      id,
      createdAt: new Date(),
    };
    this.emailMessages.set(id, message);
    return message;
  }
}

export const storage = new MemStorage();
