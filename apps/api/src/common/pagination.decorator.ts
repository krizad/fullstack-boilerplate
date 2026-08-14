import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export interface Pagination {
  page: number;
  limit: number;
  skip: number;
}

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function toInt(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  const parsed = typeof value === 'string' ? Number(value) : Number.NaN;
  if (!Number.isInteger(parsed)) {
    return fallback;
  }
  return Math.min(Math.max(parsed, min), max);
}

export const Pagination = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Pagination => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const page = toInt(
      request.query.page,
      DEFAULT_PAGE,
      1,
      Number.MAX_SAFE_INTEGER,
    );
    const limit = toInt(request.query.limit, DEFAULT_LIMIT, 1, MAX_LIMIT);
    return { page, limit, skip: (page - 1) * limit };
  },
);
