import OpenAI from "openai";
import { storage } from "./storage";
import { queryProductContext } from "./hyperspell";
import type { Ticket } from "@shared/schema";

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

export async function generateInteractiveMock(ticketId: string): Promise<string> {
  const ticket = await storage.getTicket(ticketId);
  if (!ticket) {
    throw new Error("Ticket not found");
  }

  // Get product context (screenshots and design notes)
  const productSettings = await storage.getProductSettings();

  // Build context for AI - keep it minimal for speed
  let contextPrompt = `Create a full-page HTML mockup for: ${ticket.title}

FEATURE REQUEST:
${ticket.description || ticket.title}
`;

  if (productSettings?.designNotes) {
    contextPrompt += `\nDESIGN STYLE: ${productSettings.designNotes}`;
  }

  if (productSettings?.referenceImages && productSettings.referenceImages.length > 0) {
    contextPrompt += `\nREFERENCE IMAGES (match this style): ${productSettings.referenceImages.join(', ')}`;
  }

  const prompt = `${contextPrompt}

Create a simple, full-page HTML mockup showing this feature.

REQUIREMENTS:
- Full page layout (header, content area, maybe sidebar)
- Show ONLY the specific button/feature requested - keep it minimal
- Match the design style from reference images if provided
- Make it functional (buttons click, basic interactions)
- Self-contained (no external links/CDN)
- Clean, modern design

Return ONLY the HTML document, no markdown.`;

  try {
    // Set 25 second timeout to ensure we finish within 30 seconds total
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{ role: "user", content: prompt }],
      max_completion_tokens: 4000, // Reduced for faster generation
    }, {
      signal: controller.signal as any,
    }).finally(() => clearTimeout(timeoutId));

    const htmlContent = response.choices[0]?.message?.content;
    if (!htmlContent) {
      throw new Error("No HTML generated");
    }

    // Clean up any markdown code blocks if present
    let cleanedHtml = htmlContent.trim();
    if (cleanedHtml.startsWith("```html")) {
      cleanedHtml = cleanedHtml.replace(/^```html\n?/, "").replace(/\n?```$/, "");
    } else if (cleanedHtml.startsWith("```")) {
      cleanedHtml = cleanedHtml.replace(/^```\n?/, "").replace(/\n?```$/, "");
    }

    return cleanedHtml;
  } catch (error) {
    console.error("Error generating mock:", error);
    throw error;
  }
}
