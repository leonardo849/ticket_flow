import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { UserRepository } from '../../users/repositories/user.repository.js';
import { LoginUserDTO } from '../dto/auth.dto.js';
import { comparePassword } from '../../common/crypto/password.util.js';
import {createJwt} from '../../common/crypto/jwt.util.js'
import { PlatformAdminRepository } from '../../platform-admins/repositories/platform-admin.repository.js';
import { GlobalRole } from '../../common/enums/roles.enum.js';
import { compareVerificationCode } from '../../common/crypto/code.util.js';
import { EmailService } from '../../email/email.service.js';
import {emailVerifiedTemplate} from "../../email/templates/email_verified_template.js"
@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly platformAdmin: PlatformAdminRepository,
    private readonly emailService: EmailService
  ) { }
  async loginUser(dto: LoginUserDTO) {
    const user = await this.userRepository.findUserByEmail(dto.email)
    if (!user) {
      throw new NotFoundException(`user with email ${dto.email} doesn't exist`)
    }
    const userAdmin = await this.platformAdmin.findByUserId(user.id)
    const userRole: GlobalRole = userAdmin ? GlobalRole.ADMIN : GlobalRole.USER
    
    
    const isPasswordCorrect = await  comparePassword(dto.password, user.passwordHash)
    if (isPasswordCorrect) {
      const token = createJwt({role:userRole, user_id: user.id})
      return {
        token
      }
    } 
    return null
  }
  async verifyUser(id: string, code: string) {
    const user = await this.userRepository.findUserByIdWithVerificationCode(id)
    if (!user) {
      throw new NotFoundException(`user with id ${id} doesn't exist`)
    }
    if (user.verified || !user.code_hash) {
      throw new InternalServerErrorException("user is verified or you need to order a new code")
    }
    
    const compareCode = compareVerificationCode(code, user.code_hash)
    if (compareCode) {
      await this.userRepository.updateUser(id, { code_hash: null, verified: true, verificationExpiresAt: null })
      this.emailService.send({
        to: user.email,
        subject: "your code was verified",
        html: emailVerifiedTemplate({name: user.name})
      })
      return {
        message: "user was verified"
      }
    }
    throw new BadRequestException("invalid verication code")
  }
}
