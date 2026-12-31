import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmailModule } from '../email/email.module.js';
import { User } from './entities/user.entity.js';
import { UserRepository } from './user.repository.js';
import { UsersService } from './services/users/users.service.js';
import { UsersController } from './users.controller.js';
import { UserCleanupService } from './services/user-cleanup/user-cleanup.service.js';


@Module({
  imports: [TypeOrmModule.forFeature([User]), EmailModule],
  providers: [UsersService, UserRepository, UserCleanupService],
  controllers: [UsersController],
  exports: [UserRepository],
})
export class UsersModule {}
