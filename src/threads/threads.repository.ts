import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ThreadsRepository {
  constructor(private readonly prisma: PrismaService) {}

  // Menyimpan thread baru. ID dibuat otomatis oleh database.
  create(data: { title: string; content: string; userId: string }) {
    return this.prisma.thread.create({
      data,
    });
  }

  // Mengambil seluruh thread, dimulai dari yang terbaru.
  findAll() {
    return this.prisma.thread.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Mengambil thread milik satu pengguna.
  findByUserId(userId: string) {
    return this.prisma.thread.findMany({
      where: { userId },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Mencari thread berdasarkan ID.
  findById(id: string) {
    return this.prisma.thread.findUnique({
      where: { id },
    });
  }

  // Menyimpan perubahan thread.
  update(
    id: string,
    data: {
      title?: string;
      content?: string;
    },
  ) {
    return this.prisma.thread.update({
      where: { id },
      data,
    });
  }

  // Menghapus thread dari database.
  delete(id: string) {
    return this.prisma.thread.delete({
      where: { id },
    });
  }
}
