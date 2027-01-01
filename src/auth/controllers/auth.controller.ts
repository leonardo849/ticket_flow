import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards
} from '@nestjs/common';
import { type AuthenticatedRequest } from '../../common/types/authenticated-request.js';
import { AuthService } from '../services/auth.service.js';
import { LoginResponseDTO, LoginUserDTO, UserVerifiedDTO, VerifyEmailDto } from '../dto/auth.dto.js';
import { type Response } from 'express';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiBody,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

@Controller('auth')
@ApiTags('Auth')
// @UseGuards(JwtAuthGuard)
export class AuthController {
  constructor(private readonly authService: AuthService) {}


  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log in and receive an access token' })
  @ApiBody({ type: LoginUserDTO })
  @ApiOkResponse({
    description: 'Login succeeded.',
    type: LoginResponseDTO,
  })
  @ApiNotFoundResponse({ description: 'No user exists with this email.' })
  @ApiUnauthorizedResponse({ description: 'Invalid credentials.' })
  login(@Body() dto: LoginUserDTO) {
    return this.authService.loginUser(dto)
  }

  @Post('verify')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Verify the authenticated user email' })
  @ApiBody({ type: VerifyEmailDto })
  @ApiOkResponse({ description: 'Email verified.', type: UserVerifiedDTO })
  @ApiBadRequestResponse({ description: 'Verification code is invalid.' })
  @ApiNotFoundResponse({ description: 'User was not found.' })
  @ApiUnauthorizedResponse({ description: 'Missing, invalid, or expired JWT.' })
  async verifyUser(@Req() request: AuthenticatedRequest, @Body() dto: VerifyEmailDto, @Res() res: Response) {
    const userId = request.user!.user_id
    await this.authService.verifyUser(userId, dto.code)
    return res.status(200).json({ message: "user was verified" })
  }
}
