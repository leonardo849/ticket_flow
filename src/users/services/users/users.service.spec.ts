import {
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UserRepository } from '../../repositories/user.repository.js';
import type { EmailService } from '../../../email/email.service.js';
import { UsersService } from './users.service.js';
import { PlatformAdminRepository } from '../../../platform-admins/repositories/platform-admin.repository.js';
import { GlobalRole } from '../../../common/enums/roles.enum.js';

const { hashPasswordMock, generateVerificationCodeMock } = vi.hoisted(() => ({
  hashPasswordMock: vi.fn(),
  generateVerificationCodeMock: vi.fn(),
}));

vi.mock('../../../common/crypto/password.util.js', () => ({
  hashPassword: hashPasswordMock,
}));

vi.mock('../../../common/crypto/code.util.js', () => ({
  generateVerificationCode: generateVerificationCodeMock,
}));

describe('UsersService', () => {
  let service: UsersService;
  let userRepository: {
    findUserByEmail: ReturnType<typeof vi.fn>;
    findUserById: ReturnType<typeof vi.fn>;
    createUser: ReturnType<typeof vi.fn>;
  };
  let emailService: { send: ReturnType<typeof vi.fn> };
  let adminRepository: { findByUserId: ReturnType<typeof vi.fn> }
  

  beforeEach(() => {
    vi.clearAllMocks();
    hashPasswordMock.mockResolvedValue('hashed-password');
    generateVerificationCodeMock.mockReturnValue({
      code: 'ABCD1234',
      codeHash: 'hashed-code',
    });

    userRepository = {
      findUserByEmail: vi.fn().mockResolvedValue(null),
      findUserById: vi.fn(),
      createUser: vi.fn().mockResolvedValue({
        id: 'user-1',
        name: 'Ada Lovelace',
        email: 'ada@example.com',
      }),
    };
    emailService = { send: vi.fn().mockResolvedValue(undefined) };

    adminRepository = {
      findByUserId: vi.fn().mockResolvedValue({id: 'admin-1', user_id: 'user-1'})
    }
    
    service = new UsersService(
      userRepository as unknown as UserRepository,
      emailService as unknown as EmailService,
      adminRepository as unknown as PlatformAdminRepository
    );
  });

  it('creates the user and sends a verification email', async () => {
    await expect(
      service.createUser({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        password: 'correct-horse-battery',
      }),
    ).resolves.toEqual({ message: 'user created' });

    expect(hashPasswordMock).toHaveBeenCalledWith('correct-horse-battery');
    expect(userRepository.createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        passwordHash: 'hashed-password',
        verified: false,
        code_hash: 'hashed-code',
        verificationExpiresAt: expect.any(Date),
      }),
    );
    expect(emailService.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'ada@example.com',
        subject: 'Verify your TicketFlow email',
        html: expect.stringContaining('ABCD1234'),
      }),
    );
  });

  it('throws a conflict when the email already exists', async () => {
    userRepository.findUserByEmail.mockResolvedValue({ id: 'existing-user' });

    await expect(
      service.createUser({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        password: 'correct-horse-battery',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(hashPasswordMock).not.toHaveBeenCalled();
    expect(userRepository.createUser).not.toHaveBeenCalled();
    expect(emailService.send).not.toHaveBeenCalled();
  });

  it('throws an internal server error when user creation fails', async () => {
    userRepository.createUser.mockRejectedValue(new Error('database error'));

    await expect(
      service.createUser({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        password: 'correct-horse-battery',
      }),
    ).rejects.toBeInstanceOf(InternalServerErrorException);

    expect(emailService.send).not.toHaveBeenCalled();
  });
  it('returns a profile with the admin role when the user is a platform admin', async () => {
    const user = {
      id: 'user-1',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      createdAt: new Date('2026-01-01T00:00:00Z'),
      updatedAt: new Date('2026-01-02T00:00:00Z'),
    };
    userRepository.findUserById.mockResolvedValue(user);
    adminRepository.findByUserId.mockResolvedValue({ id: 'admin-1' });

    await expect(service.findProfile(user.id)).resolves.toEqual({
      id: user.id,
      name: user.name,
      email: user.email,
      role: GlobalRole.ADMIN,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
    expect(userRepository.findUserById).toHaveBeenCalledWith(user.id);
    expect(adminRepository.findByUserId).toHaveBeenCalledWith(user.id);
  });

  it('returns the user role when the user is not a platform admin', async () => {
    const user = {
      id: 'user-1',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      createdAt: new Date('2026-01-01T00:00:00Z'),
      updatedAt: new Date('2026-01-02T00:00:00Z'),
    };
    userRepository.findUserById.mockResolvedValue(user);
    adminRepository.findByUserId.mockResolvedValue(null);

    await expect(service.findProfile(user.id)).resolves.toMatchObject({
      id: user.id,
      role: GlobalRole.USER,
    });
  });

  it('throws NotFoundException when the profile user does not exist', async () => {
    userRepository.findUserById.mockResolvedValue(null);

    await expect(service.findProfile('missing-user')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(adminRepository.findByUserId).not.toHaveBeenCalled();
  });
});
