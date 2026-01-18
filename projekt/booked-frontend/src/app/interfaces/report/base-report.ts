import { ReportReason } from './report-reason';

export interface BaseReport {
  readonly bookingId: number;
  readonly reason: ReportReason;
  readonly description: string;
  readonly photoUrls: string[];
}
