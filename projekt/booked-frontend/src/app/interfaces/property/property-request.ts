import { BaseProperty } from './base-property';
import { BaseRoom } from './room/base-room';

export interface PropertyRequest extends BaseProperty {
  readonly ownerId: number;
  readonly rooms: BaseRoom[];
}
