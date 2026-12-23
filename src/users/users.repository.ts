import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  // Mencari pengguna berdasarkan email.
  findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  // Menyimpan pengguna baru. ID dibuat otomatis oleh database.
  create(data: { username: string; email: string; passwordHash: string }) {
    return this.prisma.user.create({
      data,
    });
  }

  // Mengambil data publik pengguna berdasarkan ID.
  findPublicProfileById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        createdAt: true,
      },
    });
  }
}
