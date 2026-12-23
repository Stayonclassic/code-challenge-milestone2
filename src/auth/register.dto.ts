import { IsEmail, IsString, Matches, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({
    example: 'johndoe',
    description: 'Username of the new user',
  })
  @IsString({ message: 'Username harus berupa teks' })
  @Matches(/\S/, { message: 'Username tidak boleh kosong' })
  username!: string;

  @ApiProperty({
    example: 'john@example.com',
    description: 'User email address',
  })
  @IsEmail({}, { message: 'Format email tidak valid' })
  email!: string;

  @ApiProperty({
    example: 'SecurePass123!',
    description: 'Password with at least 8 characters',
    minLength: 8,
  })
  @IsString({ message: 'Password harus berupa teks' })
  @MinLength(8, { message: 'Password minimal 8 karakter' })
  password!: string;
}
