import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class VerifyEmailDto {
  @ApiProperty({ example: 'ABCD1234', minLength: 8, maxLength: 8 })
  @IsString()
  @IsNotEmpty()
  code: string;
}

export class LoginResponseDTO {
  @ApiProperty({ example: "Bearer {jwt}" })
  token: string
}

export class UserVerifiedDTO {
  @ApiProperty({ example: "user was verified" })
  message: string
}

export class LoginUserDTO {
  @ApiProperty({ example: 'leo@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'StrongPass123', minLength: 8, writeOnly: true })
  @IsNotEmpty()
  password: string;
  
}
