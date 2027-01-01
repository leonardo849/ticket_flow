import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateUserDTO, FindProfileDTO } from '../../dto/user.dto.js';
import { UserRepository } from '../../repositories/user.repository.js';
import { hashPassword } from '../../../common/crypto/password.util.js';
import { EmailService } from '../../../email/email.service.js';
import { verificationEmailTemplate } from '../../../email/templates/code_template.js';
import { generateVerificationCode } from '../../../common/crypto/code.util.js';
import { User } from '../../entities/user.entity.js';
import { PlatformAdminRepository } from '../../../platform-admins/repositories/platform-admin.repository.js';
import { GlobalRole } from '../../../common/enums/roles.enum.js';


@Injectable()
export class UsersService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly emailService: EmailService,
    private readonly adminRepository: PlatformAdminRepository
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
  async findUserById(id: string): Promise<User|null> {
    const user = await this.userRepository.findUserById(id)
    if (!user) {
      throw new NotFoundException(`user with id ${id} doesn't exist`)
    }
    return user
  }
  async findProfile(id: string): Promise<FindProfileDTO|null> {
    const user = await this.userRepository.findUserById(id)
    if (!user) {
      throw new NotFoundException(`user with id ${id} doesn't exist`)
    }
    const admin = await this.adminRepository.findByUserId(user.id)
    const role: GlobalRole = admin ? GlobalRole.ADMIN : GlobalRole.USER
    return new FindProfileDTO(user.id, user.name, user.email, role, user.createdAt, user.updatedAt)
  }
}
