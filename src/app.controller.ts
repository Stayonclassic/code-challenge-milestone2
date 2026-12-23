import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // Mengecek apakah API sedang berjalan.
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
