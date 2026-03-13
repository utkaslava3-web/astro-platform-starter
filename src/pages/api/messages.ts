import type { APIRoute } from 'astro';
import { getStore } from '@netlify/blobs';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const { text, author } = body;
        if (!text) {
            return new Response(JSON.stringify({ error: 'Text is required' }), { status: 400 });
        }

        const blobStore = getStore('scamm-messages');
        const timestamp = Date.now();
        const id = `${timestamp}-${Math.random().toString(36).substring(2, 9)}`;
        
        const message = {
            id,
            text,
            author: author || 'Anonymous',
            timestamp
        };

        await blobStore.setJSON(id, message);
        return new Response(JSON.stringify(message), { status: 201 });
    } catch (e) {
        console.error(e);
        return new Response(JSON.stringify({ error: 'Failed to save message' }), { status: 500 });
    }
};

export const GET: APIRoute = async () => {
    try {
        const blobStore = getStore({ name: 'scamm-messages', consistency: 'strong' });
        const data = await blobStore.list();
        
        // Fetch all message bodies
        const messages = await Promise.all(
            data.blobs.map(async ({ key }) => {
                const msg = await blobStore.get(key, { type: 'json' });
                return msg;
            })
        );
        
        // Sort by timestamp
        messages.sort((a, b) => {
            const aTime = (a as any)?.timestamp || 0;
            const bTime = (b as any)?.timestamp || 0;
            return aTime - bTime;
        });

        // Limit to last 50 messages to prevent huge payloads
        const recentMessages = messages.slice(-50);

        return new Response(JSON.stringify(recentMessages), { status: 200 });
    } catch (e) {
        console.error(e);
        return new Response(JSON.stringify({ error: 'Failed to list messages' }), { status: 500 });
    }
};
