import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { catchError, throwError } from 'rxjs';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const messageService = inject(MessageService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let summary = 'Błąd';
      let detail = 'Wystąpił nieoczekiwany błąd.';

      if (error.error instanceof ErrorEvent) {
        summary = 'Błąd połączenia';
        detail = error.error.message;
      } else {
        switch (error.status) {
          case 400:
            summary = 'Błąd danych';
            detail = extractErrorMessage(error) || 'Przesłano nieprawidłowe dane.';
            break;

          case 401:
            summary = 'Sesja wygasła';
            detail = 'Zaloguj się ponownie, aby kontynuować.';
            break;

          case 403:
            summary = 'Odmowa dostępu';
            detail = 'Nie masz wystarczających uprawnień.';
            break;

          case 404:
            summary = 'Nie znaleziono';
            detail = 'Żądany zasób nie istnieje.';
            break;

          case 409:
            summary = 'Konflikt danych';
            detail = extractErrorMessage(error) || 'Akcja nie może zostać wykonana z powodu konfliktu.';
            break;

          case 500:
            summary = 'Błąd serwera';
            detail = 'Wystąpił wewnętrzny błąd serwera. Spróbuj później.';
            break;

          case 503:
            summary = 'Serwis niedostępny';
            detail = 'Usługa jest chwilowo niedostępna.';
            break;

          default:
            summary = `Błąd ${error.status}`;
            detail = error.statusText || 'Wystąpił nieznany błąd.';
            break;
        }
      }

      messageService.add({
        severity: 'error',
        summary: summary,
        detail: detail,
        life: 5000
      });

      return throwError(() => error);
    })
  );
};

function extractErrorMessage(error: HttpErrorResponse): string | null {
  if (typeof error.error === 'string') {
    return error.error;
  }
  if (error.error?.message) {
    return error.error.message;
  }
  if (error.error?.errors && Array.isArray(error.error.errors)) {
    return error.error.errors.join(', ');
  }
  return null;
}
