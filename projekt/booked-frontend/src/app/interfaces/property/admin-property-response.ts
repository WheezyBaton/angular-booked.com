import { DecisionEvent } from '../shared/decision-event';
import { BaseProperty } from './base-property';

export interface AdminPropertyResponse extends BaseProperty, DecisionEvent {
  readonly ownerId: number;
}
