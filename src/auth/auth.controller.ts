import {
  Body,
  Controller,
  Post,
  Req,
  Res,
  UseGuards
} from '@nestjs/common';
import { type AuthenticatedRequest } from '../common/types/authenticated-request.js';
import { AuthService } from './auth.service.js';
import { LoginUserDTO, VerifyEmailDto } from './dto/auth.dto.js';
import { type Response } from 'express';
import { EmailService } from '../email/email.service.js';
import {emailVerifiedTemplate, } from "../email/templates/email_verified_template.js"

@Controller('auth')
// @UseGuards(JwtAuthGuard)
export class AuthController {
  constructor(private readonly authService: AuthService) {}


  @Post('login')
  login(@Body() dto: LoginUserDTO) {
    return this.authService.loginUser(dto)
  }

  @Post('verify')
  async verifyUser(@Req() request: AuthenticatedRequest, @Body() dto: VerifyEmailDto, @Res() res: Response) {
    const userId = request.user!.user_id
    await this.authService.verifyUser(userId, dto.code)
    return res.status(200).json({ message: "user was verified" })
  }
}