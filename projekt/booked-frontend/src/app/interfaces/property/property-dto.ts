import { DecisionEvent } from './../shared/decision-event';
import { BaseProperty } from './base-property';
import { RoomDto } from './room/room-dto';

export interface PropertyDto extends BaseProperty, DecisionEvent {
  readonly rooms: RoomDto[];
}
