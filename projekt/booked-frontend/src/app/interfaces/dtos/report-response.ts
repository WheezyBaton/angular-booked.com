export interface ReportResponse {
  id: number;
  reporterEmail: string;
  reportedUserEmail: string;
  reportedUserId: number;
  bookingRoomName: string;
  reason: string;
  description: string;
  status: string;
  photoUrls: string[];
  createdAt: string;
}
