import { DecisionStatus } from './../shared/decision-status';

export interface DecisionEvent {
  readonly id: number;
  readonly decisionStatus: DecisionStatus;
}
