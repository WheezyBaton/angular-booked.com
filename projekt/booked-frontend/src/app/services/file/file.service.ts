import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class FileService {
  private readonly http: HttpClient = inject(HttpClient);
  private readonly UPLOAD_URL = `${environment.url}/files/upload`;

  public uploadFile(file: File): Observable<string> {
    const formData: FormData = new FormData();
    formData.append('file', file);

    return this.http.post(this.UPLOAD_URL, formData, {
      responseType: 'text',
    });
  }
}
