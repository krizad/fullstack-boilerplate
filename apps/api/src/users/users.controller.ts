import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import type { AuthUser, Paginated, User } from '@repo/types';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles, RolesGuard } from '../auth';
import { Pagination } from '../common';
import type { PaginationParams } from '../common';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOkResponse({ description: 'Paginated list of users with their posts' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(
    @Pagination() pagination: PaginationParams,
  ): Promise<Paginated<User>> {
    return this.usersService.findAll(pagination);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin', 'service_role')
  @ApiCreatedResponse({ description: 'The created user' })
  create(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.usersService.create(createUserDto);
  }

  @Get('me')
  @ApiOkResponse({
    description: 'The authenticated user (from the access token)',
  })
  me(@CurrentUser() user: AuthUser): AuthUser | undefined {
    return user;
  }
}
