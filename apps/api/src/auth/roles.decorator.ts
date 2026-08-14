import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

export type AuthRole =
  'authenticated' | 'anon' | 'service_role' | 'admin' | (string & {});

export const Roles = (...roles: AuthRole[]) => SetMetadata(ROLES_KEY, roles);
