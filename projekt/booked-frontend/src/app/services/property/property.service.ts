import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PropertyDto } from '../../interfaces/dtos/property-dto';
import { environment } from '../../../environments/environment';
import { ReviewDto } from '../../interfaces/dtos/review-dto';
import { Room } from '../../interfaces/room';
import { PropertyRequest } from '../../interfaces/dtos/property-request';

@Injectable({
  providedIn: 'root',
})
export class PropertyService {
  private readonly httpClient: HttpClient = inject(HttpClient);

  public getAllActive(): Observable<PropertyDto[]> {
    return this.httpClient.get<PropertyDto[]>(`${environment.url}/properties/active`);
  }

  public getProperty(id: number): Observable<PropertyDto> {
    return this.httpClient.get<PropertyDto>(`${environment.url}/properties/${id}`);
  }

  public getReviews(propertyId: number): Observable<ReviewDto[]> {
    return this.httpClient.get<ReviewDto[]>(`${environment.url}/reviews/property/${propertyId}`);
  }

  public getAvailableRooms(propertyId: number, start: Date, end: Date): Observable<Room[]> {
    const params: HttpParams = new HttpParams()
      .set('checkIn', formatDate(start))
      .set('checkOut', formatDate(end));

    return this.httpClient.get<Room[]>(
      `${environment.url}/properties/${propertyId}/available-rooms`,
      { params },
    );
  }

  public getAllAmenities(): Observable<string[]> {
    return this.httpClient.get<string[]>(`${environment.url}/properties/amenities`);
  }

  public searchProperties(
    city?: string,
    checkIn?: Date,
    checkOut?: Date,
    amenities?: string[],
    guests?: number,
    rooms?: number,
  ): Observable<PropertyDto[]> {
    let params: HttpParams = this.buildBaseSearchParams(city, checkIn, checkOut);

    if (guests && guests > 0) {
      params = params.set('guests', guests);
    }
    if (rooms && rooms > 0) {
      params = params.set('rooms', rooms);
    }
    if (amenities && amenities.length > 0) {
      amenities.forEach((a: string) => (params = params.append('amenities', a)));
    }

    return this.httpClient.get<PropertyDto[]>(`${environment.url}/properties/search`, { params });
  }

  public getCities(): Observable<string[]> {
    return this.httpClient.get<string[]>(`${environment.url}/properties/cities`);
  }

  public createProperty(data: PropertyRequest): Observable<PropertyDto> {
    const params: HttpParams = new HttpParams().set('ownerId', data.ownerId);

    return this.httpClient.post<PropertyDto>(`${environment.url}/properties`, data, { params });
  }

  public updateProperty(id: number, data: PropertyRequest): Observable<PropertyDto> {
    return this.httpClient.put<PropertyDto>(`${environment.url}/properties/${id}`, data);
  }

  public getOwnerProperties(ownerId: number): Observable<PropertyDto[]> {
    return this.httpClient.get<PropertyDto[]>(`${environment.url}/properties/owner/${ownerId}`);
  }

  private buildBaseSearchParams(city?: string, checkIn?: Date, checkOut?: Date): HttpParams {
    let params: HttpParams = new HttpParams();

    if (city) {
      params = params.set('city', city);
    }
    if (checkIn) {
      params = params.set('checkIn', formatDate(checkIn));
    }
    if (checkOut) {
      params = params.set('checkOut', formatDate(checkOut));
    }

    return params;
  }
}

function formatDate(date: Date): string {
  const day: string = date.getDate().toString().padStart(2, '0');
  const month: string = (date.getMonth() + 1).toString().padStart(2, '0');
  const year: number = date.getFullYear();

  return `${day}.${month}.${year}`;
}
