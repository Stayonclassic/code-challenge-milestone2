import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { ThreadsRepository } from './threads.repository';
import { ThreadsService } from './threads.service';

describe('ThreadsService', () => {
  const threadsRepository = {
    findById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };
  const threadsService = new ThreadsService(
    threadsRepository as unknown as ThreadsRepository,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    threadsRepository.findById.mockResolvedValue({
      id: 'T101',
      userId: 'U001',
    });
  });

  it('pemilik dapat mengubah dan menghapus thread', async () => {
    await threadsService.update('T101', 'U001', { title: ' Baru ' });
    await threadsService.delete('T101', 'U001');

    expect(threadsRepository.update).toHaveBeenCalledWith('T101', {
      title: 'Baru',
    });
    expect(threadsRepository.delete).toHaveBeenCalledWith('T101');
  });

  it('pengguna lain tidak dapat mengubah atau menghapus thread', async () => {
    await expect(
      threadsService.update('T101', 'U002', { title: 'Baru' }),
    ).rejects.toThrow(ForbiddenException);
    await expect(threadsService.delete('T101', 'U002')).rejects.toThrow(
      ForbiddenException,
    );

    expect(threadsRepository.update).not.toHaveBeenCalled();
    expect(threadsRepository.delete).not.toHaveBeenCalled();
  });

  it('menolak update tanpa field', async () => {
    await expect(threadsService.update('T101', 'U001', {})).rejects.toThrow(
      BadRequestException,
    );
  });

  it('mengembalikan not found jika thread tidak ada', async () => {
    threadsRepository.findById.mockResolvedValue(null);

    await expect(threadsService.findById('T999')).rejects.toThrow(
      NotFoundException,
    );
    await expect(threadsService.update('T999', 'U001', {})).rejects.toThrow(
      NotFoundException,
    );
    await expect(threadsService.delete('T999', 'U001')).rejects.toThrow(
      NotFoundException,
    );
  });
});
