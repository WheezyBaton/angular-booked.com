import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { formatDate } from '@angular/common';
import { PropertyDto } from '../../interfaces/property/property-dto';
import { environment } from '../../../environments/environment';
import { ReviewDto } from '../../interfaces/review/review-dto';
import { BaseRoom } from '../../interfaces/property/room/base-room';
import { PropertyRequest } from '../../interfaces/property/property-request';

@Injectable({
  providedIn: 'root',
})
export class PropertyService {
  private readonly httpClient: HttpClient = inject(HttpClient);
  private readonly API_URL: string = `${environment.url}/properties`;

  public getAllActive(): Observable<PropertyDto[]> {
    return this.httpClient.get<PropertyDto[]>(`${this.API_URL}/active`);
  }

  public getProperty(id: number): Observable<PropertyDto> {
    return this.httpClient.get<PropertyDto>(`${this.API_URL}/${id}`);
  }

  public getReviews(propertyId: number): Observable<ReviewDto[]> {
    return this.httpClient.get<ReviewDto[]>(`${environment.url}/reviews/property/${propertyId}`);
  }

  public getAvailableRooms(propertyId: number, start: Date, end: Date): Observable<BaseRoom[]> {
    const params: HttpParams = new HttpParams()
      .set('checkIn', this.formatDateParam(start))
      .set('checkOut', this.formatDateParam(end));

    return this.httpClient.get<BaseRoom[]>(`${this.API_URL}/${propertyId}/available-rooms`, {
      params,
    });
  }

  public getAllAmenities(): Observable<string[]> {
    return this.httpClient.get<string[]>(`${this.API_URL}/amenities`);
  }

  public getCities(): Observable<string[]> {
    return this.httpClient.get<string[]>(`${this.API_URL}/cities`);
  }

  public getOwnerProperties(ownerId: number): Observable<PropertyDto[]> {
    return this.httpClient.get<PropertyDto[]>(`${this.API_URL}/owner/${ownerId}`);
  }

  //interfejs
  public searchProperties(
    city?: string,
    checkIn?: Date,
    checkOut?: Date,
    amenities?: string[],
    guests?: number,
    rooms?: number,
    minPrice?: number,
    maxPrice?: number,
  ): Observable<PropertyDto[]> {
    let params: HttpParams = this.buildBaseSearchParams(city, checkIn, checkOut);
    params = this.appendCapacityParams(params, guests, rooms);
    params = this.appendPriceParams(params, minPrice, maxPrice);
    params = this.appendAmenitiesParams(params, amenities);

    return this.httpClient.get<PropertyDto[]>(`${this.API_URL}/search`, { params });
  }

  public createProperty(data: PropertyRequest): Observable<PropertyDto> {
    const params: HttpParams = new HttpParams().set('ownerId', data.ownerId.toString());

    return this.httpClient.post<PropertyDto>(this.API_URL, data, { params });
  }

  public updateProperty(id: number, data: PropertyRequest): Observable<PropertyDto> {
    return this.httpClient.put<PropertyDto>(`${this.API_URL}/${id}`, data);
  }

  private buildBaseSearchParams(city?: string, checkIn?: Date, checkOut?: Date): HttpParams {
    let params: HttpParams = new HttpParams();

    if (city) {
      params = params.set('city', city);
    }
    if (checkIn) {
      params = params.set('checkIn', this.formatDateParam(checkIn));
    }
    if (checkOut) {
      params = params.set('checkOut', this.formatDateParam(checkOut));
    }

    return params;
  }

  private appendCapacityParams(params: HttpParams, guests?: number, rooms?: number): HttpParams {
    let updatedParams: HttpParams = params;
    if (guests && guests > 0) {
      updatedParams = updatedParams.set('guests', guests.toString());
    }
    if (rooms && rooms > 0) {
      updatedParams = updatedParams.set('rooms', rooms.toString());
    }

    return updatedParams;
  }

  private appendPriceParams(params: HttpParams, minPrice?: number, maxPrice?: number): HttpParams {
    let updatedParams: HttpParams = params;
    if (typeof minPrice === 'number') {
      updatedParams = updatedParams.set('minPrice', minPrice.toString());
    }
    if (typeof maxPrice === 'number') {
      updatedParams = updatedParams.set('maxPrice', maxPrice.toString());
    }

    return updatedParams;
  }

  private appendAmenitiesParams(params: HttpParams, amenities?: string[]): HttpParams {
    let updatedParams: HttpParams = params;
    if (amenities && amenities.length > 0) {
      amenities.forEach((amenity: string): void => {
        updatedParams = updatedParams.append('amenities', amenity);
      });
    }

    return updatedParams;
  }

  private formatDateParam(date: Date): string {
    return formatDate(date, 'dd.MM.yyyy', 'en-US');
  }
}
