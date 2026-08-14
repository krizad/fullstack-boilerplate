import { Injectable } from '@nestjs/common';
import type { Prisma } from '@repo/database';
import type {
  CreateUserInput,
  Paginated,
  PaginationMeta,
  User,
} from '@repo/types';
import { PrismaService } from '../database/database.module';
import type { PaginationParams } from '../common';

type UserWithPosts = Prisma.UserGetPayload<{ include: { posts: true } }>;

function toUser(user: UserWithPosts): User {
  return {
    ...user,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    posts: user.posts.map((post) => ({
      ...post,
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
    })),
  };
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(pagination: PaginationParams): Promise<Paginated<User>> {
    const [users, total] = await Promise.all([
      this.prisma.client.user.findMany({
        include: { posts: true },
        orderBy: { createdAt: 'asc' },
        skip: pagination.skip,
        take: pagination.limit,
      }),
      this.prisma.client.user.count(),
    ]);

    const meta: PaginationMeta = {
      page: pagination.page,
      limit: pagination.limit,
      total,
    };

    return { data: users.map(toUser), meta };
  }

  async create(data: CreateUserInput): Promise<User> {
    const user = await this.prisma.client.user.create({
      data,
      include: { posts: true },
    });
    return toUser(user);
  }
}
