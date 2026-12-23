import { IsString, Matches, ValidateIf } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateThreadDto {
  @ApiPropertyOptional({
    example: 'How do I learn NestJS?',
    description: 'Title of the discussion thread',
  })
  // Field boleh tidak dikirim, tetapi nilai null tetap ditolak.
  @ValidateIf((_, value) => value !== undefined)
  @IsString({ message: 'Judul thread harus berupa teks' })
  @Matches(/\S/, { message: 'Judul thread tidak boleh kosong' })
  title?: string;

  @ApiPropertyOptional({
    example: 'I want to understand dependency injection.',
    description: 'Content of the discussion thread',
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsString({ message: 'Isi thread harus berupa teks' })
  @Matches(/\S/, { message: 'Isi thread tidak boleh kosong' })
  content?: string;
}
