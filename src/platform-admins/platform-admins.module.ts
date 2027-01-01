import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PlatformAdmins } from './entities/platform-admins.entity.js';
import { PlatformAdminRepository } from './repositories/platform-admin.repository.js';

@Module({
  imports: [TypeOrmModule.forFeature([PlatformAdmins])],
  providers: [PlatformAdminRepository],
  exports: [PlatformAdminRepository],
})
export class PlatformAdminsModule {}