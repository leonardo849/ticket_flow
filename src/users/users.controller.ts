import { Body, Controller, Injectable, Post } from '@nestjs/common';
import { CreateUserDTO } from './dto/user.dto.js';
import { UsersService } from './services/users/users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}
  @Post("/")
  async createUser(@Body() dto: CreateUserDTO) {
    return await this.userService.createUser(dto)
  }
}
