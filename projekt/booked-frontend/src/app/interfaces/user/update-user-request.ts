import { BaseUser } from '../user/base-user';

export type UpdateUserRequest = Omit<BaseUser, 'role'>;
