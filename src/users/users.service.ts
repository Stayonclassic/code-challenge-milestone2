import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  // Mengambil profil publik pengguna tanpa email dan password.
  async findPublicProfile(id: string) {
    // Format ID: huruf U diikuti minimal tiga angka, misalnya U001.
    if (!/^U\d{3,}$/.test(id)) {
      throw new BadRequestException('Format ID pengguna tidak valid');
    }

    const user = await this.usersRepository.findPublicProfileById(id);

    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan');
    }

    return user;
  }
}
