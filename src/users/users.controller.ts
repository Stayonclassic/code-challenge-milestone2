import { Controller, Get, Param } from '@nestjs/common';
import { UsersService } from './users.service';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Mengambil profil publik pengguna.
  @Get(':id')
  @ApiOperation({
    summary: 'Get a public user profile',
  })
  @ApiParam({
    name: 'id',
    description: 'User ID',
    example: 'U001',
  })
  @ApiOkResponse({
    description: 'Public user profile retrieved successfully',
    schema: {
      example: {
        id: 'U001',
        username: 'johndoe',
        createdAt: '2026-04-20T10:00:00.000Z',
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid user ID format',
    schema: {
      example: {
        message: 'Format ID pengguna tidak valid',
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'User not found',
    schema: {
      example: {
        message: 'Pengguna tidak ditemukan',
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  findPublicProfile(@Param('id') id: string) {
    return this.usersService.findPublicProfile(id);
  }
}
