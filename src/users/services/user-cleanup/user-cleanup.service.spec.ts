import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { vi } from 'vitest';
import { User } from '../../entities/user.entity.js';
import { UserCleanupService } from './user-cleanup.service.js';

describe('UserCleanupService', () => {
  let service: UserCleanupService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserCleanupService,
        {
          provide: getRepositoryToken(User),
          useValue: { delete: vi.fn().mockResolvedValue({ affected: 0 }) },
        },
      ],
    }).compile();

    service = module.get<UserCleanupService>(UserCleanupService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
