import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { verifyJwt, type AuthJwtPayload } from '../crypto/jwt.util.js';
import { UserRepository } from '../../users/repositories/user.repository.js';
import { AuthenticatedRequest } from '../types/authenticated-request.js';


const publicRoutes = [
  { path: '/auth/login', method: 'POST' },
  { path: '/users', method: 'POST' },
  {path: "/auth/register", method: "POST"}
];

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly userRepository: UserRepository) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const isPublicRoute = publicRoutes.some(
      (route) =>(request.path === route.path ||request.path === `${route.path}/`) && request.method === route.method,
    );
    if (isPublicRoute) {
      return isPublicRoute
    }

    const authorization = request.headers.authorization;
    
    const [scheme, token, ...extra] = authorization?.trim().split(/\s+/) ?? [];

    if (scheme?.toLowerCase() !== 'bearer' || !token || extra.length > 0) {
      throw new UnauthorizedException('A valid Bearer token is required.');
    }

    try {
      const payload = verifyJwt(token);

      const user = await this.userRepository.findUserById(payload.user_id);

      if (!user) {
        throw new UnauthorizedException('User no longer exists.');
      }

      request.user = payload;

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      throw new UnauthorizedException('The access token is invalid or expired.');
    }
  }
}
