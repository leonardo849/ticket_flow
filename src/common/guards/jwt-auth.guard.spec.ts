import { UnauthorizedException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GlobalRole } from '../enums/roles.enum.js';
import type { AuthJwtPayload } from '../crypto/jwt.util.js';
import type { UserRepository } from '../../users/repositories/user.repository.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

const { verifyJwtMock } = vi.hoisted(() => ({
  verifyJwtMock: vi.fn(),
}));

vi.mock('../crypto/jwt.util.js', () => ({
  verifyJwt: verifyJwtMock,
}));

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;
  let userRepository: { findUserById: ReturnType<typeof vi.fn> };
  let request: {
    path: string;
    method: string;
    headers: { authorization?: string };
    user?: AuthJwtPayload;
  };
  let context: {
    switchToHttp: () => { getRequest: () => typeof request };
  };

  beforeEach(() => {
    vi.clearAllMocks();
    verifyJwtMock.mockReturnValue({ user_id: 'user-1', role: GlobalRole.USER });
    userRepository = { findUserById: vi.fn().mockResolvedValue({ id: 'user-1' }) };
    guard = new JwtAuthGuard(userRepository as unknown as UserRepository);
    request = {
      path: '/private',
      method: 'GET',
      headers: { authorization: 'Bearer valid-token' },
    };
    context = {
      switchToHttp: () => ({ getRequest: () => request }),
    };
  });

  it('allows the public login route without a token', async () => {
    request.path = '/auth/login';
    request.method = 'POST';
    request.headers = {};

    await expect(guard.canActivate(context as never)).resolves.toBe(true);
    expect(verifyJwtMock).not.toHaveBeenCalled();
  });

  it('rejects a request without a Bearer token', async () => {
    request.headers = {};

    await expect(guard.canActivate(context as never)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('rejects an invalid JWT', async () => {
    verifyJwtMock.mockImplementation(() => {
      throw new Error('invalid token');
    });

    await expect(guard.canActivate(context as never)).rejects.toThrow(
      'The access token is invalid or expired.',
    );
  });

  it('rejects a valid JWT when its user no longer exists', async () => {
    userRepository.findUserById.mockResolvedValue(null);

    await expect(guard.canActivate(context as never)).rejects.toThrow(
      'User no longer exists.',
    );
  });

  it('validates the user and attaches the JWT claims to the request', async () => {
    await expect(guard.canActivate(context as never)).resolves.toBe(true);

    expect(userRepository.findUserById).toHaveBeenCalledWith('user-1');
    expect(request.user).toEqual({ user_id: 'user-1', role: GlobalRole.USER });
  });
});
