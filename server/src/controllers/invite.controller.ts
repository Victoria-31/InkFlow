import type { Request, Response } from 'express';
import type { ActivateAccountInput, Invite, LoginResult } from '@inkflow/shared';
import * as inviteService from '../services/invite.service.js';
import { AUTH_COOKIE, SESSION_DURATION_MS, authCookieOptions } from '../utils/session.js';

type InviteParams = { token: string };

export async function getInvite(req: Request<InviteParams, Invite>, res: Response<Invite>) {
  res.json(await inviteService.getInvite(req.params.token));
}

export async function activateInvite(req: Request<InviteParams, LoginResult, ActivateAccountInput>, res: Response<LoginResult>) {
  const { token, role } = await inviteService.activateInvite(req.params.token, req.body);

  res
    .status(201)
    .cookie(AUTH_COOKIE, token, { ...authCookieOptions, maxAge: SESSION_DURATION_MS })
    .json({ role: role });
}
