import { NextRequest } from 'next/server';

// Mock responses for demonstration
const mockResponses = [
    "Hello! I'm here to help. What would you like to know?",
    "That's an interesting question! Let me think about that...\n\nBased on what you've shared, I would suggest considering a few different approaches. First, you might want to explore the underlying concepts more deeply. Second, try breaking down the problem into smaller, more manageable parts.",
    "Great point! There are several ways to look at this:\n\n1. **From a technical perspective** - The implementation involves careful consideration of architecture and design patterns.\n\n2. **From a practical standpoint** - You'll want to focus on what delivers the most value with the least complexity.\n\n3. **Long-term thinking** - Consider how your choices today will affect maintainability tomorrow.",
    "I understand what you're getting at. Here's my take:\n\nThe key is to balance simplicity with functionality. You don't want to over-engineer a solution, but you also don't want to create technical debt that will slow you down later.\n\nWould you like me to elaborate on any specific aspect?",
    "Absolutely! I'd be happy to help with that. Let me break it down step by step:\n\n**Step 1:** Start with understanding your requirements clearly.\n**Step 2:** Design a minimal solution that meets those requirements.\n**Step 3:** Iterate and improve based on feedback.\n\nThis approach ensures you're always moving forward with purpose.",
];

export async function POST(request: NextRequest) {
    try {
        const { messages } = await request.json();

        if (!messages || !Array.isArray(messages)) {
            return new Response('Invalid request', { status: 400 });
        }

        // Select a mock response based on message count for variety
        const responseIndex = messages.length % mockResponses.length;
        const responseText = mockResponses[responseIndex];

        // Create a streaming response
        const encoder = new TextEncoder();

        const stream = new ReadableStream({
            async start(controller) {
                // Simulate streaming by sending characters with delay
                const words = responseText.split(' ');

                for (let i = 0; i < words.length; i++) {
                    const word = words[i] + (i < words.length - 1 ? ' ' : '');
                    controller.enqueue(encoder.encode(word));

                    // Random delay between 30-80ms per word to simulate natural typing
                    await new Promise(resolve =>
                        setTimeout(resolve, 30 + Math.random() * 50)
                    );
                }

                controller.close();
            },
        });

        return new Response(stream, {
            headers: {
                'Content-Type': 'text/plain; charset=utf-8',
                'Transfer-Encoding': 'chunked',
            },
        });
    } catch (error) {
        console.error('Chat API error:', error);
        return new Response('Internal server error', { status: 500 });
    }
}
