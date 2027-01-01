import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmailModule } from '../email/email.module.js';
import { User } from './entities/user.entity.js';
import { UserRepository } from './repositories/user.repository.js';
import { UsersService } from './services/users/users.service.js';
import { UsersController } from './controllers/users.controller.js';
import { UserCleanupService } from './services/user-cleanup/user-cleanup.service.js';
import { PlatformAdminsModule } from '../platform-admins/platform-admins.module.js';


@Module({
  imports: [TypeOrmModule.forFeature([User]), EmailModule, PlatformAdminsModule],
  providers: [UsersService, UserRepository, UserCleanupService],
  controllers: [UsersController],
  exports: [UserRepository],
})
export class UsersModule {}
