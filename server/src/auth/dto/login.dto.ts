import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty()
  @IsString()
  @Transform(({ value }) => (value as string).toLowerCase())
  email: string;

  @IsString()
  @ApiProperty()
  @IsNotEmpty()
  password: string;
}
