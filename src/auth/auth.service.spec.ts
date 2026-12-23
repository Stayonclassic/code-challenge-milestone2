import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Prisma } from '../generated/prisma/client';
import { UsersRepository } from '../users/users.repository';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const usersRepository = { findByEmail: jest.fn(), create: jest.fn() };
  const jwtService = new JwtService({ secret: 'test-secret' });
  const authService = new AuthService(
    usersRepository as unknown as UsersRepository,
    jwtService,
  );

  const registerDto = {
    username: ' johndoe ',
    email: 'John@Example.com',
    password: 'Password123!',
  };

  beforeEach(() => jest.resetAllMocks());

  it('menyimpan password dalam bentuk hash dan tidak mengembalikannya', async () => {
    usersRepository.findByEmail.mockResolvedValue(null);
    usersRepository.create.mockImplementation((data: object) =>
      Promise.resolve({ id: 'U001', createdAt: new Date(), ...data }),
    );

    const result = await authService.register(registerDto);

    const [[saved]] = usersRepository.create.mock.calls as [
      [{ username: string; email: string; passwordHash: string }],
    ];
    expect(saved.username).toBe('johndoe');
    expect(saved.email).toBe('john@example.com');
    expect(await bcrypt.compare('Password123!', saved.passwordHash)).toBe(true);
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('menolak email yang sudah terdaftar', async () => {
    usersRepository.findByEmail.mockResolvedValue({ id: 'U001' });

    await expect(authService.register(registerDto)).rejects.toThrow(
      new BadRequestException('Email sudah terdaftar'),
    );
    expect(usersRepository.create).not.toHaveBeenCalled();
  });

  it('menolak email yang didaftarkan pada waktu bersamaan', async () => {
    usersRepository.findByEmail.mockResolvedValue(null);
    usersRepository.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('duplicate', {
        code: 'P2002',
        clientVersion: 'test',
      }),
    );

    await expect(authService.register(registerDto)).rejects.toThrow(
      new BadRequestException('Email sudah terdaftar'),
    );
  });

  it('login mengembalikan JWT yang berisi ID pengguna', async () => {
    usersRepository.findByEmail.mockResolvedValue({
      id: 'U001',
      email: 'john@example.com',
      passwordHash: await bcrypt.hash('Password123!', 4),
    });

    const result = await authService.login(registerDto);

    expect(jwtService.verify(result.access_token)).toMatchObject({
      sub: 'U001',
    });
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('menolak login dengan password salah atau email tidak terdaftar', async () => {
    const error = new UnauthorizedException('Email atau password salah');

    usersRepository.findByEmail.mockResolvedValue({
      passwordHash: await bcrypt.hash('password-lain', 4),
    });
    await expect(authService.login(registerDto)).rejects.toThrow(error);

    usersRepository.findByEmail.mockResolvedValue(null);
    await expect(authService.login(registerDto)).rejects.toThrow(error);
  });
});
