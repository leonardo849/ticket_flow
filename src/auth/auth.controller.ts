import {
  Body,
  Controller,
  Post,
  UseGuards
} from '@nestjs/common';
import {JwtAuthGuard} from "../common/guards/jwt-auth.guard.js"

import { AuthService } from './auth.service.js';
import { LoginUserDTO } from './dto/auth.dto.js';

@Controller('auth')
// @UseGuards(JwtAuthGuard)
export class AuthController {
  constructor(private readonly authService: AuthService) {}


  @Post('login')
  login(@Body() dto: LoginUserDTO) {
    return this.authService.loginUser(dto)
  }
}