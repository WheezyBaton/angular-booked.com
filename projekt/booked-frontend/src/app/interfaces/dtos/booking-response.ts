export interface BookingResponse {
  id: number;
  checkInDate: string;
  checkOutDate: string;
  totalPrice: number;
  status: string;
  roomName: string;
  property: {
    id: number;
    name: string;
  };
}
