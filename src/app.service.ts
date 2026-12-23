import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  // Menampilkan status API.
  getHello(): string {
    return 'Q&A Forum API sedang berjalan';
  }
}
