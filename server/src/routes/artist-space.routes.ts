import { Router } from 'express';
import {
  artistProfileSchema,
  idParamSchema,
  internalNoteSchema,
  messageSchema,
  projectListQuerySchema,
  requestDecisionSchema,
} from '@inkflow/shared';
import {
  getArtistDashboard,
  getArtistProfile,
  updateArtistPortrait,
  updateArtistProfile,
} from '../controllers/artist.controller.js';
import { getThread, postMessage } from '../controllers/message.controller.js';
import {
  acceptRequest,
  declineRequest,
  getArtistProject,
  listArtistProjects,
  resendInvite,
  updateInternalNote,
} from '../controllers/project.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { receivePortrait } from '../middlewares/upload.js';
import { validateBody, validateParams, validateQuery } from '../middlewares/validate.js';

// Every route below requires an ARTIST session
export const artistSpaceRouter = Router();

artistSpaceRouter.use(requireAuth, requireRole('ARTIST'));
artistSpaceRouter.get('/dashboard', getArtistDashboard);
artistSpaceRouter.get('/profile', getArtistProfile);
artistSpaceRouter.put('/profile', validateBody(artistProfileSchema), updateArtistProfile);
artistSpaceRouter.put('/profile/portrait', receivePortrait, updateArtistPortrait);
artistSpaceRouter.get('/projects', validateQuery(projectListQuerySchema), listArtistProjects);
artistSpaceRouter.get('/projects/:id', validateParams(idParamSchema), getArtistProject);
artistSpaceRouter.patch(
  '/projects/:id/note',
  validateParams(idParamSchema),
  validateBody(internalNoteSchema),
  updateInternalNote,
);
artistSpaceRouter.post('/projects/:id/accept', validateParams(idParamSchema), validateBody(requestDecisionSchema), acceptRequest);
artistSpaceRouter.post(
  '/projects/:id/decline',
  validateParams(idParamSchema),
  validateBody(requestDecisionSchema),
  declineRequest,
);
artistSpaceRouter.post('/projects/:id/invite', validateParams(idParamSchema), resendInvite);
artistSpaceRouter.get('/projects/:id/messages', validateParams(idParamSchema), getThread);
artistSpaceRouter.post('/projects/:id/messages', validateParams(idParamSchema), validateBody(messageSchema), postMessage);
