import { ConflictException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateUserDTO } from '../../dto/user.dto.js';
import { UserRepository } from '../../user.repository.js';
import { hashPassword } from '../../../common/crypto/password.util.js';
import { EmailService } from '../../../email/email.service.js';
import { verificationEmailTemplate } from '../../../email/templates/code_template.js';
import { generateVerificationCode } from '../../../common/crypto/code.util.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly emailService: EmailService,
  ) {}
  async createUser(dto: CreateUserDTO) {
    const userExists = (await this.userRepository.findUserByEmail(dto.email))
    if (userExists) {
      throw new ConflictException(`user with that email already exists`)
    }
    try {
      const fifteenLater = new Date(Date.now() + 0.5 * 60 * 1000)
      const hash = await hashPassword(dto.password)
      const {code, codeHash} = generateVerificationCode()
      const user = await this.userRepository.createUser({name: dto.name, email: dto.email, passwordHash: hash, verificationExpiresAt: fifteenLater, verified: false, code_hash: codeHash})
      
      this.emailService.send({
        to: user.email,
        subject: 'Verify your TicketFlow email',
        html: verificationEmailTemplate({
          name: user.name,
          code,
        }),
      });
      return {message: "user created"}
    } catch (err) {
      throw new InternalServerErrorException("could not create user")
    }
  }
}
