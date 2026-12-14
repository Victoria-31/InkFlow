import type { Request, Response } from 'express';
import type { Message, MessageInput, Thread } from '@inkflow/shared';
import { getAccount } from '../middlewares/auth.js';
import * as messageService from '../services/message.service.js';

// id is already checked by validateParams(idParamSchema)
type ProjectParams = { id: string };

export async function getThread(req: Request<ProjectParams, Thread>, res: Response<Thread>) {
  res.json(await messageService.getThread(Number(req.params.id), getAccount(req)));
}

export async function postMessage(req: Request<ProjectParams, Message, MessageInput>, res: Response<Message>) {
  res.status(201).json(await messageService.postMessage(Number(req.params.id), getAccount(req), req.body));
}
