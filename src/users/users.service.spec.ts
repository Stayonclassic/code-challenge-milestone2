import { BadRequestException, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { UsersService } from './users.service';

describe('UsersService', () => {
  const usersRepository = { findPublicProfileById: jest.fn() };
  const usersService = new UsersService(
    usersRepository as unknown as UsersRepository,
  );

  beforeEach(() => jest.resetAllMocks());

  it('menerima ID dengan tiga angka atau lebih', async () => {
    usersRepository.findPublicProfileById.mockResolvedValue({ id: 'U001' });

    await expect(usersService.findPublicProfile('U001')).resolves.toBeDefined();
    await expect(
      usersService.findPublicProfile('U1000'),
    ).resolves.toBeDefined();
  });

  it('menolak format ID yang salah', async () => {
    for (const id of ['U1', 'T101', 'u001', 'U001x']) {
      await expect(usersService.findPublicProfile(id)).rejects.toThrow(
        BadRequestException,
      );
    }
  });

  it('mengembalikan not found jika pengguna tidak ada', async () => {
    usersRepository.findPublicProfileById.mockResolvedValue(null);

    await expect(usersService.findPublicProfile('U999')).rejects.toThrow(
      NotFoundException,
    );
  });
});
