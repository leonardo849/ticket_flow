import { IsEmail, Matches, MaxLength, MinLength } from "class-validator";
import { GlobalRole } from "../../common/enums/roles.enum.js";
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDTO {
  @ApiProperty({ example: 'leo@example.com', maxLength: 255 })
  @IsEmail()
  @ApiProperty({ example: 'Leonardo Silva', maxLength: 255 })
  @MaxLength(255)
  email: string

  @MaxLength(255)
  name: string
  
  @ApiProperty({ example: 'StrongPass123', minLength: 8, maxLength: 255 })
  @Matches(/^\S{8,}$/)
  @MinLength(8)
  password: string
}

export class CreateUserResponseDTO {
  @ApiProperty({ example: 'user created' })
  message!: string;
}

export class FindProfileDTO {
  @ApiProperty({ format: 'uuid' })
  readonly id: string;

  @ApiProperty({ example: 'Leonardo Silva' })
  readonly name: string;

  @ApiProperty({ example: 'leo@example.com' })
  readonly email: string;

  @ApiProperty({ enum: GlobalRole, example: GlobalRole.USER })
  readonly role: GlobalRole;

  @ApiProperty({ type: String, format: 'date-time' })
  readonly createdAt: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  readonly updatedAt: Date;

  constructor(
    id: string,
    name: string,
    email: string,
    role: GlobalRole,
    createdAt: Date,
    updatedAt: Date,
  ) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.role = role;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}
