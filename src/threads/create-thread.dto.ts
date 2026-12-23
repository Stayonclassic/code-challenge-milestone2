import { IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateThreadDto {
  @ApiProperty({
    example: 'How do I learn NestJS?',
    description: 'Title of the discussion thread',
  })
  @IsString({ message: 'Judul thread harus berupa teks' })
  @Matches(/\S/, { message: 'Judul thread tidak boleh kosong' })
  title!: string;

  @ApiProperty({
    example: 'I want to understand dependency injection.',
    description: 'Content of the discussion thread',
  })
  @IsString({ message: 'Isi thread harus berupa teks' })
  @Matches(/\S/, { message: 'Isi thread tidak boleh kosong' })
  content!: string;
}
