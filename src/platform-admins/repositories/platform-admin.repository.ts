import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { PlatformAdmins } from '../entities/platform-admins.entity.js';

@Injectable()
export class PlatformAdminRepository {
  constructor(
    @InjectRepository(PlatformAdmins)
    private readonly repository: Repository<PlatformAdmins>,
  ) {}

  async findByUserId(userId: string): Promise<PlatformAdmins | null> {
    return this.repository.findOne({
      where: {
        user: { id: userId },
      },
    });
  }
}