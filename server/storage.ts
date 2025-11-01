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
