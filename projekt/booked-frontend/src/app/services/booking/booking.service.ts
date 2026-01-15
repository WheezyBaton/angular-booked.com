import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BookingRequest } from '../../interfaces/dtos/booking-request';
import { BookingResponse } from '../../interfaces/dtos/booking-response';
import { OwnerBookingResponse } from '../../interfaces/dtos/owner-booking-response';

@Injectable({
  providedIn: 'root',
})
export class BookingService {
  private readonly http: HttpClient = inject(HttpClient);

  public createBooking(bookingData: BookingRequest): Observable<BookingResponse> {
    return this.http.post<BookingResponse>(`${environment.url}/bookings`, bookingData);
  }

  public getMyBookings(): Observable<BookingResponse[]> {
    return this.http.get<BookingResponse[]>(`${environment.url}/bookings/my`);
  }

  public cancelBooking(bookingId: number): Observable<void> {
    return this.http.patch<void>(`${environment.url}/bookings/${bookingId}/cancel`, {});
  }

  public payBooking(bookingId: number): Observable<void> {
    return this.http.patch<void>(`${environment.url}/bookings/${bookingId}/pay`, {});
  }

  public getOwnerBookings(): Observable<OwnerBookingResponse[]> {
    return this.http.get<OwnerBookingResponse[]>(`${environment.url}/bookings/owner`);
  }

  public confirmBooking(id: number): Observable<void> {
    return this.http.patch<void>(`${environment.url}/bookings/${id}/confirm`, {});
  }

  public completeBooking(id: number): Observable<void> {
    return this.http.patch<void>(`${environment.url}/bookings/${id}/complete`, {});
  }
}
