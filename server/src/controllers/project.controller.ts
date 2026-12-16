import type { Request, Response } from 'express';
import type {
  ArtistProjectDetail,
  ArtistProjectListItem,
  ClientProjectDetail,
  ClientProjectListItem,
  InternalNote,
  ProjectListQuery,
  ProjectSummary,
  RequestDecision,
} from '@inkflow/shared';
import { getAccount } from '../middlewares/auth.js';
import * as projectService from '../services/project.service.js';
import * as requestDecisionService from '../services/request-decision.service.js';

// id is already checked by validateParams(idParamSchema)
type ProjectParams = { id: string };
type NoParams = Record<string, never>;

// status is already checked by validateQuery(projectListQuerySchema)
export async function listArtistProjects(
  req: Request<NoParams, ArtistProjectListItem[], unknown, ProjectListQuery>,
  res: Response<ArtistProjectListItem[]>,
) {
  res.json(await projectService.listArtistProjects(getAccount(req).id, req.query.status));
}

export async function getArtistProject(req: Request<ProjectParams, ArtistProjectDetail>, res: Response<ArtistProjectDetail>) {
  res.json(await projectService.getArtistProject(Number(req.params.id), getAccount(req).id));
}

export async function listClientProjects(
  req: Request<NoParams, ClientProjectListItem[]>,
  res: Response<ClientProjectListItem[]>,
) {
  res.json(await projectService.listClientProjects(getAccount(req).id));
}

export async function getClientProject(req: Request<ProjectParams, ClientProjectDetail>, res: Response<ClientProjectDetail>) {
  res.json(await projectService.getClientProject(Number(req.params.id), getAccount(req).id));
}

export async function acceptRequest(req: Request<ProjectParams, ProjectSummary, RequestDecision>, res: Response<ProjectSummary>) {
  res.json(await requestDecisionService.acceptRequest(Number(req.params.id), getAccount(req).id, req.body));
}

export async function declineRequest(
  req: Request<ProjectParams, ProjectSummary, RequestDecision>,
  res: Response<ProjectSummary>,
) {
  res.json(await requestDecisionService.declineRequest(Number(req.params.id), getAccount(req).id, req.body));
}

export async function resendInvite(req: Request<ProjectParams>, res: Response) {
  await requestDecisionService.resendInvite(Number(req.params.id), getAccount(req).id);
  res.sendStatus(204);
}

export async function updateInternalNote(req: Request<ProjectParams, InternalNote, InternalNote>, res: Response<InternalNote>) {
  res.json(await projectService.updateInternalNote(Number(req.params.id), getAccount(req).id, req.body));
}
