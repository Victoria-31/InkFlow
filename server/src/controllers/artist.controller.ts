import type { Request, Response } from 'express';
import type { ArtistDashboard, ArtistPortrait, ArtistProfile, ArtistProfileUpdate, ProjectRequest } from '@inkflow/shared';
import { getAccount } from '../middlewares/auth.js';
import * as artistService from '../services/artist.service.js';
import * as projectRequestService from '../services/project-request.service.js';

type ArtistParams = { username: string };
type PublicArtist = Awaited<ReturnType<typeof artistService.getPublicArtist>>;
type CreatedProject = Awaited<ReturnType<typeof projectRequestService.createProjectRequest>>;

export async function getArtist(req: Request<ArtistParams, PublicArtist>, res: Response<PublicArtist>) {
  res.json(await artistService.getPublicArtist(req.params.username));
}

export async function createProject(req: Request<ArtistParams, CreatedProject, ProjectRequest>, res: Response<CreatedProject>) {
  const images = Array.isArray(req.files) ? req.files.map((file) => file.buffer) : [];
  const project = await projectRequestService.createProjectRequest(req.params.username, req.body, images);
  res.status(201).json(project);
}

export async function getArtistDashboard(req: Request<Record<string, never>, ArtistDashboard>, res: Response<ArtistDashboard>) {
  res.json(await artistService.getArtistDashboard(getAccount(req).id));
}

type NoParams = Record<string, never>;

export async function getArtistProfile(req: Request<NoParams, ArtistProfile>, res: Response<ArtistProfile>) {
  res.json(await artistService.getArtistProfile(getAccount(req).id));
}

export async function updateArtistProfile(
  req: Request<NoParams, ArtistProfile, ArtistProfileUpdate>,
  res: Response<ArtistProfile>,
) {
  res.json(await artistService.updateArtistProfile(getAccount(req).id, req.body));
}

export async function updateArtistPortrait(req: Request<NoParams, ArtistPortrait>, res: Response<ArtistPortrait>) {
  res.json(await artistService.updateArtistPortrait(getAccount(req).id, req.file?.buffer));
}
