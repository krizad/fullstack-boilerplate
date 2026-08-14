import { Injectable } from '@nestjs/common';
import type { Prisma } from '@repo/database';
import type { CreateUserInput, User } from '@repo/types';
import { PrismaService } from '../database/database.module';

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

  async findAll(): Promise<User[]> {
    const users = await this.prisma.client.user.findMany({
      include: { posts: true },
      orderBy: { createdAt: 'asc' },
    });
    return users.map(toUser);
  }

  async create(data: CreateUserInput): Promise<User> {
    const user = await this.prisma.client.user.create({
      data,
      include: { posts: true },
    });
    return toUser(user);
  }
}
