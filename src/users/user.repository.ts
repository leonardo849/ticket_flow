import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from '../users/entities/user.entity.js'

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  async findUserByEmail(email: string): Promise<User | null> {
    return this.users.findOne({ where: { email }, select: {id: true, email: true, passwordHash: true}})
  }

  async findUserById(id: string): Promise<User | null> {
    return this.users.findOne({ where: { id } })
  }
  async findUserByIdWithVerificationCode(
    id: string,
  ): Promise<User | null> {
    return this.users.findOne({
      where: { id },
      select: {
        id: true,
        code_hash: true,
        email: true,
        name: true,
        verified: true,
        verificationExpiresAt: true,
      },
    });
  }

  async createUser(user: Partial<User>): Promise<User> {
    const newUser = this.users.create(user);

    return this.users.save(newUser);
  }

  async updateUser(
    id: string,
    data: Partial<User>,
  ): Promise<void> {
    await this.users.update(id, data);
  }
}