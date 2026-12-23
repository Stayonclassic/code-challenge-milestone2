import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(configService: ConfigService) {
    const connectionString = configService.getOrThrow<string>('DATABASE_URL');

    const adapter = new PrismaPg({ connectionString });

    super({ adapter });
  }

  // Membuka koneksi database saat aplikasi dimulai.
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  // Menutup koneksi database saat aplikasi berhenti.
  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
