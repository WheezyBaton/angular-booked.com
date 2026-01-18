import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BookingRequest } from '../../interfaces/booking/booking-request';
import { BookingResponse } from '../../interfaces/booking/booking-response';
import { OwnerBookingResponse } from '../../interfaces/booking/owner-booking-response';

@Injectable({
  providedIn: 'root',
})
export class BookingService {
  private readonly http: HttpClient = inject(HttpClient);
  private readonly API_URL = `${environment.url}/bookings`;

  public createBooking(bookingData: BookingRequest): Observable<BookingResponse> {
    return this.http.post<BookingResponse>(this.API_URL, bookingData);
  }

  public getMyBookings(): Observable<BookingResponse[]> {
    return this.http.get<BookingResponse[]>(`${this.API_URL}/my`);
  }

  public cancelBooking(bookingId: number): Observable<void> {
    return this.http.patch<void>(`${this.API_URL}/${bookingId}/cancel`, {});
  }

  public payBooking(bookingId: number): Observable<void> {
    return this.http.patch<void>(`${this.API_URL}/${bookingId}/pay`, {});
  }

  public getOwnerBookings(): Observable<OwnerBookingResponse[]> {
    return this.http.get<OwnerBookingResponse[]>(`${this.API_URL}/owner`);
  }

  public confirmBooking(id: number): Observable<void> {
    return this.http.patch<void>(`${this.API_URL}/${id}/confirm`, {});
  }

  public completeBooking(id: number): Observable<void> {
    return this.http.patch<void>(`${this.API_URL}/${id}/complete`, {});
  }
}
