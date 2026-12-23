import { BadRequestException, ValidationPipe } from '@nestjs/common';

// Memvalidasi body request dan menolak field yang tidak dikenal.
export const validationPipe = new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
  exceptionFactory: (errors) =>
    new BadRequestException(
      errors.flatMap((error) =>
        error.constraints?.whitelistValidation
          ? [`Field ${error.property} tidak diizinkan`]
          : Object.values(error.constraints ?? {}),
      ),
    ),
});
