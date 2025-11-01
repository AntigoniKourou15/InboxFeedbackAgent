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
Generate a complete, interactive HTML page that demonstrates exactly how this feature would work in the product.

REQUIREMENTS:
1. Create a full HTML document with embedded CSS and JavaScript
2. Use modern, clean design that matches the product's style
3. Make it fully interactive - buttons should work, forms should validate, modals should open/close
4. Include realistic placeholder data relevant to the feature
5. Use semantic HTML5 and responsive design
6. Style it professionally with attention to:
   - Typography hierarchy
   - Consistent spacing and padding
   - Appropriate color scheme (professional, not garish)
   - Button states (hover, active, disabled)
   - Form validation feedback
7. Add subtle animations and transitions for better UX
8. Make sure all interactive elements from mockParams are functional

IMPORTANT:
- DO NOT include external dependencies or CDN links
- All CSS must be in a <style> tag
- All JavaScript must be in a <script> tag
- The page must be completely self-contained
- Focus on the specific feature requested, not the entire application
- Make it look production-ready, not like a wireframe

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
