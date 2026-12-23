import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { ThreadsRepository } from './threads.repository';
import { CreateThreadDto } from './create-thread.dto';
import { UpdateThreadDto } from './update-thread.dto';

@Injectable()
export class ThreadsService {
  constructor(private readonly threadsRepository: ThreadsRepository) {}

  // Membuat thread baru.
  create(userId: string, dto: CreateThreadDto) {
    return this.threadsRepository.create({
      title: dto.title.trim(),
      content: dto.content.trim(),
      userId,
    });
  }

  // Mengambil seluruh thread.
  findAll() {
    return this.threadsRepository.findAll();
  }

  // Mengambil thread milik pengguna yang sedang login.
  findByUserId(userId: string) {
    return this.threadsRepository.findByUserId(userId);
  }

  // Mengambil detail thread berdasarkan ID.
  async findById(id: string) {
    const thread = await this.threadsRepository.findById(id);

    if (!thread) {
      throw new NotFoundException('Thread tidak ditemukan');
    }

    return thread;
  }

  // Memperbarui thread setelah memastikan pemiliknya.
  async update(id: string, userId: string, dto: UpdateThreadDto) {
    const thread = await this.threadsRepository.findById(id);

    if (!thread) {
      throw new NotFoundException('Thread tidak ditemukan');
    }

    if (thread.userId !== userId) {
      throw new ForbiddenException(
        'Anda hanya dapat mengubah thread milik sendiri',
      );
    }

    const data = {
      ...(dto.title !== undefined && {
        title: dto.title.trim(),
      }),
      ...(dto.content !== undefined && {
        content: dto.content.trim(),
      }),
    };

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('Minimal satu field harus diisi');
    }

    return this.threadsRepository.update(id, data);
  }

  // Menghapus thread setelah memastikan pemiliknya.
  async delete(id: string, userId: string) {
    const thread = await this.threadsRepository.findById(id);

    if (!thread) {
      throw new NotFoundException('Thread tidak ditemukan');
    }

    if (thread.userId !== userId) {
      throw new ForbiddenException(
        'Anda hanya dapat menghapus thread milik sendiri',
      );
    }

    await this.threadsRepository.delete(id);

    return {
      message: 'Thread berhasil dihapus',
    };
  }
}
