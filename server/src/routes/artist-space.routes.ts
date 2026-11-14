import { Router } from 'express';
import { idParamSchema, projectListQuerySchema, requestDecisionSchema } from '@inkflow/shared';
import { acceptRequest, declineRequest, getArtistProject, listArtistProjects } from '../controllers/project.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { validateBody, validateParams, validateQuery } from '../middlewares/validate.js';

// Every route below requires an ARTIST session
export const artistSpaceRouter = Router();

artistSpaceRouter.use(requireAuth, requireRole('ARTIST'));
artistSpaceRouter.get('/projects', validateQuery(projectListQuerySchema), listArtistProjects);
artistSpaceRouter.get('/projects/:id', validateParams(idParamSchema), getArtistProject);
artistSpaceRouter.post('/projects/:id/accept', validateParams(idParamSchema), validateBody(requestDecisionSchema), acceptRequest);
artistSpaceRouter.post(
  '/projects/:id/decline',
  validateParams(idParamSchema),
  validateBody(requestDecisionSchema),
  declineRequest,
);
