import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PropertyDto } from '../../interfaces/dtos/property-dto';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PropertyService {
  private httpClient = inject(HttpClient);

  getAllActive(): Observable<PropertyDto[]> {
    return this.httpClient.get<PropertyDto[]>(environment.url + `/properties/active`);
  }
}
