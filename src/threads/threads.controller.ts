import { Body, Controller, Get, Post, Put, Delete, Req, UseGuards, Param } from '@nestjs/common';
import { ThreadsService } from './threads.service';
import { CreateThreadDto } from './create-thread.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateThreadDto } from './update-thread.dto';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';

const threadExample = {
  id: 'T101',
  title: 'How do I set up environment variables in Node.js?',
  content:
    'I am new to backend development and confused about how to hide my API keys.',
  userId: 'U001',
  createdAt: '2026-04-22T08:15:00.000Z',
  updatedAt: '2026-04-22T08:15:00.000Z',
};

@ApiTags('Threads')
@Controller('threads')
export class ThreadsController {
  constructor(private readonly threadsService: ThreadsService) {}

  // Membuat thread baru.
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new discussion thread' })
  @ApiBody({ type: CreateThreadDto })
  @ApiCreatedResponse({
    description: 'Thread successfully created',
    schema: { example: threadExample },
  })
  @ApiBadRequestResponse({
    description: 'Invalid request body',
    schema: {
      example: {
        message: ['Judul thread tidak boleh kosong'],
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid JWT',
    schema: {
      example: {
        message: 'Token tidak ada atau tidak valid',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Req()
    request: {
      user: {
        userId: string;
        email: string;
      };
    },
    @Body() dto: CreateThreadDto,
  ) {
    return this.threadsService.create(request.user.userId, dto);
  }

  // Mengambil seluruh thread.
  @ApiOperation({ summary: 'Get all discussion threads' })
  @ApiOkResponse({
    description: 'Threads retrieved successfully',
    schema: { example: [threadExample] },
  })
  @Get()
  findAll() {
    return this.threadsService.findAll();
  }

  // Mengambil thread milik pengguna yang sedang login.
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get threads belonging to the authenticated user' })
  @ApiOkResponse({
    description: 'User threads retrieved successfully',
    schema: { example: [threadExample] },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid JWT',
    schema: {
      example: {
        message: 'Token tidak ada atau tidak valid',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @Get('my-threads')
  @UseGuards(JwtAuthGuard)
  findMyThreads(
    @Req()
    request: {
      user: {
        userId: string;
        email: string;
      };
    },
  ) {
    return this.threadsService.findByUserId(request.user.userId);
  }

  // Mengambil detail thread.
  @ApiOperation({ summary: 'Get a specific thread by ID' })
  @ApiParam({
    name: 'id',
    description: 'Thread ID',
    example: 'T101',
  })
  @ApiOkResponse({
    description: 'Thread retrieved successfully',
    schema: { example: threadExample },
  })
  @ApiNotFoundResponse({
    description: 'Thread not found',
    schema: {
      example: {
        message: 'Thread tidak ditemukan',
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  @Get(':id')
  findById(@Param('id') id: string) {
    return this.threadsService.findById(id);
  }

  // Memperbarui thread milik pengguna.
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an existing thread' })
  @ApiParam({
    name: 'id',
    description: 'Thread ID',
    example: 'T101',
  })
  @ApiBody({ type: UpdateThreadDto })
  @ApiOkResponse({
    description: 'Thread successfully updated',
    schema: { example: threadExample },
  })
  @ApiBadRequestResponse({
    description: 'Invalid request body',
    schema: {
      example: {
        message: ['Judul thread tidak boleh kosong'],
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid JWT',
    schema: {
      example: {
        message: 'Token tidak ada atau tidak valid',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiForbiddenResponse({
    description: 'User does not own this thread',
    schema: {
      example: {
        message: 'Anda hanya dapat mengubah thread milik sendiri',
        error: 'Forbidden',
        statusCode: 403,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Thread not found',
    schema: {
      example: {
        message: 'Thread tidak ditemukan',
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  @Put(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id') id: string,
    @Req()
    request: {
      user: {
        userId: string;
        email: string;
      };
    },
    @Body() dto: UpdateThreadDto,
  ) {
    return this.threadsService.update(id, request.user.userId, dto);
  }

  // Menghapus thread milik pengguna.
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete an existing thread' })
  @ApiParam({
    name: 'id',
    description: 'Thread ID',
    example: 'T101',
  })
  @ApiOkResponse({
    description: 'Thread successfully deleted',
    schema: { example: { message: 'Thread berhasil dihapus' } },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid JWT',
    schema: {
      example: {
        message: 'Token tidak ada atau tidak valid',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiForbiddenResponse({
    description: 'User does not own this thread',
    schema: {
      example: {
        message: 'Anda hanya dapat menghapus thread milik sendiri',
        error: 'Forbidden',
        statusCode: 403,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Thread not found',
    schema: {
      example: {
        message: 'Thread tidak ditemukan',
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  delete(
    @Param('id') id: string,
    @Req()
    request: {
      user: {
        userId: string;
        email: string;
      };
    },
  ) {
    return this.threadsService.delete(id, request.user.userId);
  }
}
