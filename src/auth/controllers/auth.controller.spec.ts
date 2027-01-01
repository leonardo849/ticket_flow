import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { AuthController } from './auth.controller.js';
import { AuthService } from '../services/auth.service.js';

describe('AuthController', () => {
  let controller: AuthController;
  let mockAuthService: {
    loginUser: ReturnType<typeof vi.fn>;
    verifyUser: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockAuthService = {
      loginUser: vi.fn(),
      verifyUser: vi.fn().mockResolvedValue({ message: 'user was verified' }),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('passes login credentials to AuthService', async () => {
    const dto = { email: 'leo@example.com', password: 'password123' };
    const result = { token: 'jwt-token' };
    mockAuthService.loginUser.mockResolvedValue(result);

    await expect(controller.login(dto)).resolves.toEqual(result);
    expect(mockAuthService.loginUser).toHaveBeenCalledWith(dto);
  });

  it('verifies the authenticated user and sends an HTTP 200 response', async () => {
    const request = {
      user: { user_id: 'user-123', role: 'USER' },
    } as Parameters<AuthController['verifyUser']>[0];
    const dto = { code: 'ABCD1234' };
    const response = {
      status: vi.fn(),
      json: vi.fn(),
    };
    response.status.mockReturnValue(response);

    const result = await controller.verifyUser(
      request,
      dto,
      response as unknown as Parameters<AuthController['verifyUser']>[2],
    );

    expect(mockAuthService.verifyUser).toHaveBeenCalledWith('user-123', 'ABCD1234');
    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith({ message: 'user was verified' });
    expect(result).toBeUndefined();
  });
});
