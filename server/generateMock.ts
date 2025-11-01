import { storage } from "./storage";
import { generateMockFromTemplate } from "./mockTemplate";

export async function generateInteractiveMock(ticketId: string): Promise<string> {
  const ticket = await storage.getTicket(ticketId);
  if (!ticket) {
    throw new Error("Ticket not found");
  }

  // Get product settings for branding
  const productSettings = await storage.getProductSettings();

  // Generate mock instantly using template
  return generateMockFromTemplate(ticket, productSettings);
}
