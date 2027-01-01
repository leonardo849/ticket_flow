import { Module } from '@nestjs/common';
import { AuthController } from './controllers/auth.controller.js';
import { AuthService } from './services/auth.service.js';
import { UsersModule } from '../users/users.module.js';
import { PlatformAdminsModule } from '../platform-admins/platform-admins.module.js';
import { EmailModule } from '../email/email.module.js';

@Module({
  imports: [
    UsersModule,
    PlatformAdminsModule,
    EmailModule
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
