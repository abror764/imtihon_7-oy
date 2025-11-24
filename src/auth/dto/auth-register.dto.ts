import { IsNotEmpty, IsString, MinLength, IsIn, IsEmail, IsOptional } from 'class-validator';

export class AuthRegisterDto {

  @IsNotEmpty()
  @IsString()
  username: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  @IsIn(['admin', 'staff', 'user'])
  role?: string;
}
