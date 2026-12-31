import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsersModule } from '../users/users.module.js';
import { PlatformAdminsModule } from '../platform-admins/platform-admins.module.js';

@Module({
  imports: [
    UsersModule,
    PlatformAdminsModule,
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
