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

  // Get product context
  const productSettings = await storage.getProductSettings();
  
  // Query Hyperspell for relevant design documentation
  const designContext = await queryProductContext(
    `${ticket.title} ${ticket.description} design system UI components`,
    5
  );

  // Build comprehensive context for AI
  let contextPrompt = `You are creating an interactive HTML mockup for a product feature request.

TICKET DETAILS:
Title: ${ticket.title}
Type: ${ticket.type}
Description: ${ticket.description}
Suggested Solution: ${ticket.suggestedSolution || "Not specified"}
Component: ${ticket.component}
Priority: ${ticket.priority}

MOCK PARAMETERS:
${JSON.stringify(ticket.mockParams, null, 2)}
`;

  if (productSettings) {
    contextPrompt += `\n\nPRODUCT CONTEXT:
Product Name: ${productSettings.productName}
Product Description: ${productSettings.productDescription || "Not provided"}
Design Notes: ${productSettings.designNotes || "Not provided"}
`;
  }

  if (designContext) {
    contextPrompt += `\n\nDESIGN DOCUMENTATION:
${designContext}
`;
  }

  const prompt = `${contextPrompt}

TASK:
Create a simple, focused HTML mockup that shows ONLY the specific feature the user requested.

REQUIREMENTS:
1. Keep it minimal and focused - show just the requested feature
2. Create a single page with the specific button/component/feature mentioned in the ticket
3. Use clean, modern styling with neutral colors
4. Make interactive elements functional (buttons click, forms validate, etc.)
5. Include only what's necessary - no extra navigation, headers, or unrelated UI
6. Use simple, readable typography
7. Center the feature on the page for easy viewing

STYLE GUIDELINES:
- Use a neutral color palette (grays, whites, one accent color)
- Keep spacing generous and clean
- Make buttons and inputs clearly visible
- Add basic hover states for interactive elements
- Use sans-serif fonts

IMPORTANT:
- DO NOT include external dependencies or CDN links
- All CSS must be in a <style> tag
- All JavaScript must be in a <script> tag  
- Keep it simple - focus only on demonstrating the requested feature
- No complex layouts or full application scaffolding
- The mockup should show exactly what the user described in their feedback

Return ONLY the complete HTML document, no explanations or markdown code blocks.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{ role: "user", content: prompt }],
      max_completion_tokens: 16000,
    });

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
