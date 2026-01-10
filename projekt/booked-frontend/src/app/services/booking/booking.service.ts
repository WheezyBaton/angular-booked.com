import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BookingRequest } from '../../interfaces/dtos/booking-request';
import { BookingResponse } from '../../interfaces/dtos/booking-response';

@Injectable({
  providedIn: 'root',
})
export class BookingService {
  private http = inject(HttpClient);

  createBooking(bookingData: BookingRequest): Observable<BookingResponse> {
    return this.http.post<BookingResponse>(environment.url + `/bookings`, bookingData);
  }

  getMyBookings(): Observable<BookingResponse[]> {
    return this.http.get<BookingResponse[]>(environment.url + `/bookings/my`);
  }

  cancelBooking(bookingId: number): Observable<void> {
    return this.http.patch<void>(environment.url + `/bookings/` + bookingId + `/cancel`, {});
  }

  payBooking(bookingId: number): Observable<void> {
    return this.http.patch<void>(environment.url + `/bookings/` + bookingId + `/pay`, {});
  }
}
