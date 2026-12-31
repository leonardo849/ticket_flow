import jwt from 'jsonwebtoken';
import { GlobalRole } from '../enums/roles.enum.js';

export interface AuthJwtPayload {
  user_id: string;
  role: GlobalRole;
}

export function createJwt(payload: AuthJwtPayload, expiresInHours = 1): string {
  if (!Number.isFinite(expiresInHours) || expiresInHours <= 0) {
    throw new Error('JWT expiration must be a positive number of hours.');
  }

  return jwt.sign(payload, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: expiresInHours * 60 * 60,
  });
}

export function verifyJwt<T extends AuthJwtPayload = AuthJwtPayload>(
  token: string,
): T {
  return jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] }) as T;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SALT;
  if (!secret) throw new Error('JWT_SALT must be set in the environment.');
  return secret;
}
