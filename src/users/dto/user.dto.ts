import { IsEmail, Matches, MaxLength, MinLength } from "class-validator";

export class CreateUserDTO {
  @IsEmail()
  @MaxLength(255)
  email: string

  @MaxLength(255)
  name: string
  
  @Matches(/^\S{8,}$/)
  @MinLength(8)
  password: string
}