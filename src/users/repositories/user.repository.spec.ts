import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Repository } from 'typeorm';
import { User } from '../entities/user.entity.js';
import { UserRepository } from './user.repository.js';

describe('UserRepository', () => {
  let repository: UserRepository;
  let typeOrmRepository: {
    findOne: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    typeOrmRepository = {
      findOne: vi.fn(),
      create: vi.fn(),
      save: vi.fn(),
      update: vi.fn(),
    };
    repository = new UserRepository(
      typeOrmRepository as unknown as Repository<User>,
    );
  });

  it('finds a user by email and selects the password hash for login', async () => {
    const user = { id: 'user-1', email: 'ada@example.com' } as User;
    typeOrmRepository.findOne.mockResolvedValue(user);

    await expect(repository.findUserByEmail(user.email)).resolves.toBe(user);
    expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
      where: { email: user.email },
      select: { id: true, email: true, passwordHash: true },
    });
  });

  it('finds a user by ID', async () => {
    const user = { id: 'user-1' } as User;
    typeOrmRepository.findOne.mockResolvedValue(user);

    await expect(repository.findUserById(user.id)).resolves.toBe(user);
    expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
      where: { id: user.id },
    });
  });

  it('selects verification fields when finding a user by ID', async () => {
    const user = { id: 'user-1', code_hash: 'hash' } as User;
    typeOrmRepository.findOne.mockResolvedValue(user);

    await expect(
      repository.findUserByIdWithVerificationCode(user.id),
    ).resolves.toBe(user);
    expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
      where: { id: user.id },
      select: {
        id: true,
        code_hash: true,
        email: true,
        name: true,
        verified: true,
        verificationExpiresAt: true,
      },
    });
  });

  it('creates and saves a user', async () => {
    const input = { name: 'Ada', email: 'ada@example.com' };
    const entity = { ...input } as User;
    typeOrmRepository.create.mockReturnValue(entity);
    typeOrmRepository.save.mockResolvedValue(entity);

    await expect(repository.createUser(input)).resolves.toBe(entity);
    expect(typeOrmRepository.create).toHaveBeenCalledWith(input);
    expect(typeOrmRepository.save).toHaveBeenCalledWith(entity);
  });

  it('updates a user by ID', async () => {
    const changes = { verified: true };
    typeOrmRepository.update.mockResolvedValue({ affected: 1 });

    await expect(repository.updateUser('user-1', changes)).resolves.toBeUndefined();
    expect(typeOrmRepository.update).toHaveBeenCalledWith('user-1', changes);
  });
});
