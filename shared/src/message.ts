import { z } from 'zod';
import { requiredText } from './validation.js';

// Response of GET /api/artist/projects/:id/messages and /api/client/projects/:id/messages
export type Thread = { messages: Message[]; isOpen: boolean };

// Item of GET /api/artist/projects/:id/messages and /api/client/projects/:id/messages (dates as ISO strings)
export type Message = { id: number; content: string; createdAt: string; authorName: string; isMine: boolean };

// Body of POST /api/artist/projects/:id/messages and /api/client/projects/:id/messages
export const messageSchema = z.object({
  content: requiredText(2000),
});

export type MessageInput = z.infer<typeof messageSchema>;
