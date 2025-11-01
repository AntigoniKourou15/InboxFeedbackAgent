import Hyperspell from 'hyperspell';

let hyperspellClient: Hyperspell | null = null;

export function getHyperspellClient(): Hyperspell {
  if (!hyperspellClient) {
    const apiKey = process.env.HYPERSPELL_API_KEY;
    if (!apiKey) {
      throw new Error("HYPERSPELL_API_KEY environment variable is not set");
    }
    hyperspellClient = new Hyperspell({ apiKey });
  }
  return hyperspellClient;
}

/**
 * Query Hyperspell for relevant product documentation based on feedback content
 */
export async function queryProductContext(
  feedbackContent: string,
  limit: number = 5
): Promise<string> {
  try {
    const client = getHyperspellClient();
    
    const results = await client.query({
      userId: 'product-docs',
      query: feedbackContent,
      collection: 'product-documentation',
      limit,
    });

    if (!results || results.length === 0) {
      return "";
    }

    const contextParts = results.map((result: any, index: number) => {
      return `[Doc ${index + 1}] ${result.content}`;
    });

    return contextParts.join('\n\n');
  } catch (error) {
    console.error('Error querying Hyperspell:', error);
    return "";
  }
}

/**
 * Add product documentation to Hyperspell
 */
export async function addProductDocumentation(
  content: string,
  metadata?: Record<string, any>
): Promise<void> {
  try {
    const client = getHyperspellClient();
    
    await client.addMemory({
      userId: 'product-docs',
      content,
      collection: 'product-documentation',
      metadata,
    });
    
    console.log('✓ Added documentation to Hyperspell');
  } catch (error) {
    console.error('Error adding documentation to Hyperspell:', error);
    throw error;
  }
}
