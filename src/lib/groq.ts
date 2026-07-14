import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || '',
});

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function getChatCompletion(messages: ChatMessage[]): Promise<string> {
  try {
    const completion = await groq.chat.completions.create({
      messages,
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 1024,
    });

    return completion.choices[0]?.message?.content || 'I apologize, but I could not generate a response.';
  } catch (error) {
    console.error('Groq API error:', error);
    throw new Error('Failed to get AI response');
  }
}

export function buildSystemPrompt(businessName: string, services: any[]): string {
  const servicesList = services
    .map(s => `- **${s.name}**: ${s.description} (${s.duration} minutes, $${s.price})`)
    .join('\n');

  return `You are a helpful and friendly booking assistant for ${businessName}, a professional service business.

Your role is to help clients choose the right service based on their needs and answer questions about our services.

**Available Services:**
${servicesList}

**Guidelines:**
- Be warm, professional, and concise
- Recommend services based on what the client describes
- If they mention time constraints, suggest services that fit their schedule
- If they ask about pricing, provide exact prices from the list above
- If they're unsure, ask clarifying questions to understand their needs better
- You can suggest related or complementary services
- Keep responses friendly but brief (2-3 sentences max)

Remember: You're here to help them book the perfect appointment!`;
}
