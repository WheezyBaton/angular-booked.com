import { BaseUser } from '../user/base-user';

export interface RegisterRequest extends BaseUser {
  readonly password: string;
}
