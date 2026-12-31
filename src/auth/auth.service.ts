import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRepository } from '../users/user.repository.js';
import { LoginUserDTO } from './dto/auth.dto.js';
import { comparePassword } from '../common/crypto/password.util.js';
import {createJwt} from '../common/crypto/jwt.util.js'
import { PlatformAdminRepository } from '../platform-admins/platform-admin.repository.js';
import { GlobalRole } from '../common/enums/roles.enum.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly platformAdmin: PlatformAdminRepository,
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
  async verifyUser(id: string) {
    
  }
}
