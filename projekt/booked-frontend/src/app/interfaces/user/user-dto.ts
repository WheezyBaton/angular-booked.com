import { BaseUser } from './base-user';

export interface UserDto extends BaseUser {
  readonly id: number;
}
