import { OpenAI } from 'openai';

export const dynamic = 'force-dynamic';

const openai = new OpenAI({
    baseURL: process.env.LM_STUDIO_BASE_URL,
    apiKey: 'lm-studio', // LM Studio doesn't require a real API key
});

export async function POST(req: Request) {
    try {
        const { messages } = await req.json();

        // Call our Python FastAPI middleware
        const response = await fetch('http://localhost:8000/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Failed to call Python middleware');
        }

        const data = await response.json();
        const content = data.content;

        // Since the current frontend expects a stream, we can simulate it or update the frontend.
        // For now, let's just return the content as a single chunk in a stream-like way
        // or just return a Response if the frontend can handle it.
        // The chat-interface.tsx uses a reader, so we must return a ReadableStream or just the text.

        const stream = new ReadableStream({
            start(controller) {
                controller.enqueue(new TextEncoder().encode(content));
                controller.close();
            },
        });

        return new Response(stream, {
            headers: {
                'Content-Type': 'text/plain; charset=utf-8',
                'Cache-Control': 'no-cache',
            },
        });
    } catch (error: any) {
        console.error('Chat API Error:', error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
}
