import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Repository } from 'typeorm';
import { PlatformAdmins } from '../entities/platform-admins.entity.js';
import { PlatformAdminRepository } from './platform-admin.repository.js';

describe("PlatformAdminRepository", () => {
  let repository: PlatformAdminRepository
  let typeOrmRepository: {
    findOne: ReturnType<typeof vi.fn>;
  }

  beforeEach(() => {
    typeOrmRepository =  {
      findOne: vi.fn()
    }

    repository = new PlatformAdminRepository(
      typeOrmRepository as unknown as Repository<PlatformAdmins>
    )
  })

  it('finds admin by user_id', async () => {
    const userId = 'user-123';
    const platformAdmin = { id: 'admin-1', user: { id: userId } };
    typeOrmRepository.findOne.mockResolvedValue(platformAdmin)

    await expect(repository.findByUserId(userId)).resolves.toBe(platformAdmin)
    expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
      where: { user: { id: userId } },
    });
  })
})
