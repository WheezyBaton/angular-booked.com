import { UserRole } from './role';

export interface BaseUser {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly role: UserRole;
}
