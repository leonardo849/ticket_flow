import { Request } from 'express';
import { verifyJwt, type AuthJwtPayload } from '../crypto/jwt.util.js';
export type AuthenticatedRequest = Request & { user?: AuthJwtPayload };