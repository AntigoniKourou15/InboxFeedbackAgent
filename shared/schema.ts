import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const productSettings = pgTable("product_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productName: text("product_name").notNull(),
  productDescription: text("product_description"),
  referenceImages: text("reference_images").array().notNull().default(sql`ARRAY[]::text[]`),
  designNotes: text("design_notes"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertProductSettingsSchema = createInsertSchema(productSettings).omit({
  id: true,
  updatedAt: true,
});

export type InsertProductSettings = z.infer<typeof insertProductSettingsSchema>;
export type ProductSettings = typeof productSettings.$inferSelect;

export const tickets = pgTable("tickets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  description: text("description"),
  priority: text("priority").notNull(),
  component: text("component").notNull(),
  suggestedSolution: text("suggested_solution"),
  impact: text("impact"),
  mockParams: jsonb("mock_params"),
  nextQuestion: text("next_question"),
  status: text("status").notNull().default("drafted"),
  sender: text("sender").notNull(),
  screenshot: text("screenshot"),
  threadId: text("thread_id"),
  inboxId: text("inbox_id"),
  messageId: text("message_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTicketSchema = createInsertSchema(tickets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertTicket = z.infer<typeof insertTicketSchema>;
export type Ticket = typeof tickets.$inferSelect;

export const emailMessages = pgTable("email_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ticketId: varchar("ticket_id").notNull(),
  from: text("from").notNull(),
  sender: text("sender").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertEmailMessageSchema = createInsertSchema(emailMessages).omit({
  id: true,
  createdAt: true,
});

export type InsertEmailMessage = z.infer<typeof insertEmailMessageSchema>;
export type EmailMessage = typeof emailMessages.$inferSelect;
