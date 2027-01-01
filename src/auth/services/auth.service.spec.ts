import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { AuthService } from './auth.service.js';
import { UserRepository } from '../../users/repositories/user.repository.js';
import { PlatformAdminRepository } from '../../platform-admins/repositories/platform-admin.repository.js';
import { EmailService } from '../../email/email.service.js';

const { compareVerificationCodeMock } = vi.hoisted(() => ({
  compareVerificationCodeMock: vi.fn(),
}));

vi.mock('../../common/crypto/code.util.js', () => ({
  compareVerificationCode: compareVerificationCodeMock,
}));
import { compareVerificationCode } from '../../common/crypto/code.util.js';

describe('AuthService', () => {
  let service: AuthService;

  let mockUserRepository: {
    findUserByEmail: ReturnType<typeof vi.fn>;
    findUserByIdWithVerificationCode: ReturnType<typeof vi.fn>;
    updateUser: ReturnType<typeof vi.fn>;
  };

  let mockPlatformAdminRepository: {
    findByUserId: ReturnType<typeof vi.fn>;
  };

  let mockEmailService: {
    send: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockUserRepository = {
      findUserByEmail: vi.fn(),
      findUserByIdWithVerificationCode: vi.fn(),
      updateUser: vi.fn(),
    };

    mockPlatformAdminRepository = {
      findByUserId: vi.fn(),
    };

    mockEmailService = {
      send: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UserRepository, useValue: mockUserRepository },
        {
          provide: PlatformAdminRepository,
          useValue: mockPlatformAdminRepository,
        },
        { provide: EmailService, useValue: mockEmailService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should throw NotFoundException when user does not exist', async () => {
    const dto = {
      email: 'leo@example.com',
      password: 'password123',
    };
  
    mockUserRepository.findUserByEmail.mockResolvedValue(null);
  
    await expect(service.loginUser(dto)).rejects.toThrow(
      'user with email leo@example.com doesn\'t exist',
    );
  
    expect(mockUserRepository.findUserByEmail).toHaveBeenCalledWith(
      dto.email,
    );
  
    expect(mockPlatformAdminRepository.findByUserId).not.toHaveBeenCalled();
  });
  
  it('should throw BadRequestException when verification code is invalid', async () => {
    const user = {
      id: 'user-123',
      name: 'Leonardo',
      email: 'leo@example.com',
      passwordHash: 'hashed-password',
      verified: false,
      code_hash: 'hashed-verification-code',
      verificationExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  
    mockUserRepository.findUserByIdWithVerificationCode.mockResolvedValue(user);
  
    vi.mocked(compareVerificationCode).mockReturnValue(false);
  
    await expect(
      service.verifyUser(user.id, 'WRONG123'),
    ).rejects.toThrow('invalid verication code');
  
    expect(compareVerificationCode).toHaveBeenCalledWith(
      'WRONG123',
      user.code_hash,
    );
  
    expect(mockUserRepository.updateUser).not.toHaveBeenCalled();
    expect(mockEmailService.send).not.toHaveBeenCalled();
  });
  it('user verified', async () => {
    const user = {
      id: 'user-123',
      name: 'Leonardo',
      email: 'leo@example.com',
      passwordHash: 'hashed-password',
      verified: false,
      code_hash: 'hashed-verification-code',
      verificationExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  
    mockUserRepository.findUserByIdWithVerificationCode.mockResolvedValue(user);
  
    vi.mocked(compareVerificationCode).mockReturnValue(true);
  
    const result = await service.verifyUser(user.id, 'WRONG123');
    
    expect(result).toEqual({
      message: 'user was verified',
    });
  
    expect(compareVerificationCode).toHaveBeenCalledWith(
      'WRONG123',
      user.code_hash,
    );
  
    expect(mockUserRepository.updateUser).toHaveBeenCalled();
    expect(mockEmailService.send).toHaveBeenCalled();
  });
});
