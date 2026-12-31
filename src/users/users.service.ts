import { Injectable } from '@nestjs/common';
import { CreateUserDTO } from './dto/user.dto.js';
import { UserRepository } from './user.repository.js';
import { hashPassword } from '../common/crypto/password.util.js';
import { EmailService } from '../email/email.service.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly emailService: EmailService,
  ) {}
  async createUser(dto: CreateUserDTO) {
    const fifteenLater = new Date(Date.now() + 15 * 60 * 1000)
    const hash = await hashPassword(dto.password)
    await this.userRepository.createUser({name: dto.name, email: dto.email, passwordHash: hash, verificationExpiresAt: fifteenLater, verified: false})
  }
}
