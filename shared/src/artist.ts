import type { Availability } from './availability.js';
import type { ProjectStatus } from './project-status.js';

export type Style = { id: number; name: string };

// Response of GET /api/artists/:username
export type PublicArtist = {
  username: string;
  firstName: string;
  lastName: string;
  bio: string | null;
  city: string | null;
  portrait: string | null;
  workingSlots: Availability[];
  styles: Style[];
  allStyles: Style[];
};

// Response of POST /api/artists/:username/projects
export type CreatedProjectRequest = { id: number; status: ProjectStatus };

// Response of GET /api/artist/dashboard (dates as ISO strings)
export type ArtistDashboard = {
  nextAppointment: {
    projectId: number;
    date: string;
    durationMinutes: number;
    firstName: string;
    lastName: string;
    bodyArea: string;
  } | null;
};
