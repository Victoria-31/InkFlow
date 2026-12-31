import { z } from 'zod';
import type { Style } from './artist.js';
import type { Availability } from './availability.js';
import { PROJECT_STATUSES, type ProjectStatus } from './project-status.js';
import type { ReferenceImage } from './reference.js';

// Response of GET /api/client/projects/:id
export type ProjectSummary = { id: number; status: ProjectStatus };

// Query of GET /api/artist/projects
export const projectListQuerySchema = z.object({
  status: z.enum(PROJECT_STATUSES, 'invalid_status').optional(),
});
export type ProjectListQuery = z.output<typeof projectListQuerySchema>;

// Item of GET /api/artist/projects (dates as ISO strings)
export type ArtistProjectListItem = {
  id: number;
  status: ProjectStatus;
  createdAt: string;
  firstName: string;
  lastName: string;
  bodyArea: string;
  styles: Style[];
  budgetMin: number | null;
  budgetMax: number | null;
  description: string;
  hasValidatedSketch: boolean;
};

// Item of GET /api/client/projects (dates as ISO strings)
export type ClientProjectListItem = {
  id: number;
  status: ProjectStatus;
  createdAt: string;
  artistName: string;
  bodyArea: string;
};

// Response of GET /api/client/projects/:id
export type ClientProjectDetail = ClientProjectListItem & { size: string; description: string };

// Response of GET /api/artist/projects/:id
export type ArtistProjectDetail = ArtistProjectListItem & {
  email: string;
  size: string;
  availability: Availability[];
  flexibleSchedule: boolean;
  internalNote: string;
  hasPendingInvite: boolean;
  references: ReferenceImage[];
};

// Body and response of PATCH /api/artist/projects/:id/note
export const internalNoteSchema = z.object({
  internalNote: z.string('required').trim().max(5000, 'too_long'),
});
export type InternalNote = z.output<typeof internalNoteSchema>;
