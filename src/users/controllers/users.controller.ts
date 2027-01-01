import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CreateUserDTO, CreateUserResponseDTO, FindProfileDTO } from '../dto/user.dto.js';
import { UsersService } from '../services/users/users.service.js';
import {  type AuthenticatedRequest }from "../../common/types/authenticated-request.js"

@Controller('users')
@ApiTags('Users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a user account' })
  @ApiCreatedResponse({
    description: 'User created and verification email sent.',
    type: CreateUserResponseDTO,
  })
  @ApiConflictResponse({ description: 'A user with this email already exists.' })
  async createUser(@Body() dto: CreateUserDTO) {
    return await this.userService.createUser(dto)
  }

  @Get('profile')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get the authenticated user profile' })
  @ApiOkResponse({ type: FindProfileDTO })
  @ApiUnauthorizedResponse({ description: 'Missing, invalid, or expired JWT.' })
  async findProfile(@Req() request: AuthenticatedRequest) {
    const id = request.user!.user_id
    const user = await this.userService.findProfile(id)
    return user
  }
}
