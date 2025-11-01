import OpenAI from "openai";
import { storage } from "./storage";
import type { InsertTicket } from "@shared/schema";
import { queryProductContext } from "./hyperspell";

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

interface ClassificationResult {
  type: "feature" | "bug" | "ux";
  title: string;
  summary: string;
  description: string;
  priority: "p1" | "p2" | "p3";
  component: string;
  suggestedSolution: string;
  impact: string;
  mockParams: {
    buttons: string[];
    inputs: string[];
    has_modal: boolean;
    labels: Record<string, string>;
  };
  nextQuestion: string | null;
}

export async function classifyAndGenerateMock(
  emailBody: string,
  sender: string,
  screenshotUrl?: string
): Promise<Partial<InsertTicket>> {
  // Fetch product settings to include in context
  const productSettings = await storage.getProductSettings();
  
  // Query Hyperspell for relevant product documentation
  const hyperspellContext = await queryProductContext(emailBody, 5);
  
  // Build product context for the AI
  let productContext = "";
  if (productSettings) {
    productContext = `
PRODUCT CONTEXT:
Product Name: ${productSettings.productName}
Product Description: ${productSettings.productDescription || "Not provided"}
Design Notes: ${productSettings.designNotes || "Not provided"}
Number of Reference Images: ${productSettings.referenceImages?.length || 0}

When generating mock parameters, ensure they match the design style and patterns of ${productSettings.productName}.
`;
  }

  // Add Hyperspell-retrieved documentation if available
  if (hyperspellContext) {
    productContext += `\n\nRELEVANT PRODUCT DOCUMENTATION:
${hyperspellContext}
`;
  }

  const prompt = `You are analyzing user feedback for a product. Classify the feedback and generate a structured ticket.

${productContext}

USER FEEDBACK:
From: ${sender}
Message: ${emailBody}
${screenshotUrl ? `Screenshot provided: ${screenshotUrl}` : ""}

TASK:
1. Classify the feedback type (feature/bug/ux)
2. Assign priority (p1/p2/p3) based on impact
3. Identify the component (reports/onboarding/risk/billing/unknown)
4. Create a clear title and summary
5. Generate mock parameters for a wireframe that would address this feedback
6. Ask ONE clarifying question if needed (or null if everything is clear)

MOCK PARAMETERS GUIDELINES:
- buttons: array of button identifiers (e.g., ["export", "filter", "save"])
- inputs: array of input field identifiers (e.g., ["dateRange", "format"])
- has_modal: boolean indicating if the feature needs a modal/dialog
- labels: object mapping identifiers to display text (e.g., {"export": "Export Data"})

${productSettings ? `The mock should match ${productSettings.productName}'s design style.` : ""}

Return ONLY valid JSON in this exact format:
{
  "type": "feature|bug|ux",
  "title": "Clear concise title",
  "summary": "Brief 1-2 sentence summary",
  "description": "Detailed description of the issue/request",
  "priority": "p1|p2|p3",
  "component": "reports|onboarding|risk|billing|unknown",
  "suggestedSolution": "How this could be addressed",
  "impact": "Who this affects and how much",
  "mockParams": {
    "buttons": ["button1", "button2"],
    "inputs": ["input1"],
    "has_modal": false,
    "labels": {
      "button1": "Display Text",
      "input1": "Field Label"
    }
  },
  "nextQuestion": "Specific question for the user or null"
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_completion_tokens: 8192,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from AI");
    }

    const result: ClassificationResult = JSON.parse(content);

    return {
      type: result.type,
      title: result.title,
      summary: result.summary,
      description: result.description,
      priority: result.priority,
      component: result.component,
      suggestedSolution: result.suggestedSolution,
      impact: result.impact,
      mockParams: result.mockParams,
      nextQuestion: result.nextQuestion,
      status: result.nextQuestion ? "clarifying" : "drafted",
      sender,
      screenshot: screenshotUrl,
    };
  } catch (error) {
    console.error("Classification error:", error);
    // Return a basic fallback classification
    return {
      type: "feature",
      title: "User Feedback",
      summary: emailBody.substring(0, 200),
      description: emailBody,
      priority: "p2",
      component: "unknown",
      suggestedSolution: "Needs analysis",
      impact: "To be determined",
      mockParams: {
        buttons: [],
        inputs: [],
        has_modal: false,
        labels: {},
      },
      nextQuestion: "Could you provide more details about this request?",
      status: "drafted",
      sender,
      screenshot: screenshotUrl,
    };
  }
}

export async function updateTicketWithFeedback(
  ticketId: string,
  userResponse: string
): Promise<Partial<InsertTicket> | null> {
  const ticket = await storage.getTicket(ticketId);
  if (!ticket) return null;

  // Handle YES confirmation
  if (userResponse.trim().toUpperCase().startsWith("YES")) {
    return {
      status: "confirmed",
      nextQuestion: null,
    };
  }

  // Handle NOT THIS rejection
  if (userResponse.trim().toUpperCase().startsWith("NOT THIS")) {
    return {
      status: "closed",
      nextQuestion: null,
    };
  }

  // Handle CHANGE: updates
  if (userResponse.trim().toUpperCase().startsWith("CHANGE:")) {
    const changeRequest = userResponse.substring(7).trim();
    
    const productSettings = await storage.getProductSettings();
    let productContext = "";
    if (productSettings) {
      productContext = `
PRODUCT CONTEXT:
Product Name: ${productSettings.productName}
When updating the mock, ensure it matches ${productSettings.productName}'s design style.
`;
    }

    const prompt = `Based on the user's change request, update the ticket information.

${productContext}

ORIGINAL TICKET:
Type: ${ticket.type}
Title: ${ticket.title}
Summary: ${ticket.summary}
Mock Params: ${JSON.stringify(ticket.mockParams)}

USER CHANGE REQUEST:
${changeRequest}

Update the relevant fields and regenerate mockParams if needed.
Return ONLY valid JSON with the updated fields:
{
  "title": "Updated title if changed",
  "summary": "Updated summary if changed",
  "description": "Updated description if changed",
  "mockParams": { updated mock params },
  "nextQuestion": "Follow-up question or null if confirmed"
}`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_completion_tokens: 8192,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) return null;

      const updates = JSON.parse(content);
      return {
        ...updates,
        status: updates.nextQuestion ? "clarifying" : "confirmed",
      };
    } catch (error) {
      console.error("Update error:", error);
      return null;
    }
  }

  return null;
}
