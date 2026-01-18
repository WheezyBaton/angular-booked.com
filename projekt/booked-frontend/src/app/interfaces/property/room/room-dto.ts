import { BaseRoom } from './base-room';

export interface RoomDto extends BaseRoom {
  readonly id: number;
}
