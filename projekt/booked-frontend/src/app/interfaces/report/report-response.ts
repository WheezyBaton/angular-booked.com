import { DecisionEvent } from '../shared/decision-event';
import { BaseReport } from './base-report';

export interface ReportResponse extends BaseReport, DecisionEvent {
  readonly reporterEmail: string;
  readonly reportedUserEmail: string;
  readonly reportedUserId: number;
  readonly roomName: string;
  readonly createdAt: string;
}
