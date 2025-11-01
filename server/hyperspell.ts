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
  maxResults: number = 5
): Promise<string> {
  try {
    const client = getHyperspellClient();
    
    // Query all collections - Hyperspell will return the most relevant documents
    const response = await client.memories.search({
      query: feedbackContent,
      sources: ['collections'],
      options: {
        max_results: maxResults
      }
    });

    if (!response.documents || response.documents.length === 0) {
      return "";
    }

    const contextParts = response.documents.map((doc: any, index: number) => {
      return `[Doc ${index + 1}] ${doc.text || doc.content}`;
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
  title?: string
): Promise<void> {
  try {
    const client = getHyperspellClient();
    
    await client.memories.add({
      text: content,
      collection: 'product-documentation',
      title,
    });
    
    console.log('✓ Added documentation to Hyperspell');
  } catch (error) {
    console.error('Error adding documentation to Hyperspell:', error);
    throw error;
  }
}
