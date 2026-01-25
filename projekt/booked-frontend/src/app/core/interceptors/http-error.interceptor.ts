import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { catchError, throwError } from 'rxjs';
import { STATUS_HANDLERS } from '../../shared/constants/http-status-handlers';
import { ApiError } from '../../interfaces/shared/api/api-error';
import { ApiValidationError } from '../../interfaces/shared/api/api-validation-error';
import { ErrorMessage } from '../../interfaces/shared/api/error-message';

type ErrorHandlerFn = (backendMessage: string | null) => ErrorMessage;

function isApiError(value: unknown): value is ApiError {
  return (
    !!value &&
    typeof value === 'object' &&
    'message' in value &&
    typeof (value as ApiError).message === 'string'
  );
}

function isApiValidationError(value: unknown): value is ApiValidationError {
  return (
    !!value &&
    typeof value === 'object' &&
    'errors' in value &&
    Array.isArray((value as ApiValidationError).errors)
  );
}

function extractBackendMessage(error: HttpErrorResponse): string | null {
  if (typeof error.error === 'string') {
    return error.error;
  }
  if (isApiValidationError(error.error)) {
    return error.error.errors.join(', ');
  }
  if (isApiError(error.error)) {
    return error.error.message;
  }

  return null;
}

function resolveErrorData(error: HttpErrorResponse): ErrorMessage {
  if (error.error instanceof ErrorEvent) {
    return {
      summary: 'Błąd połączenia',
      detail: error.error.message,
    };
  }

  const backendMessage = extractBackendMessage(error);
  const handler = STATUS_HANDLERS[error.status] as ErrorHandlerFn | undefined;

  if (handler) {
    return handler(backendMessage);
  }

  return {
    summary: 'Nieoczekiwany błąd',
    detail: backendMessage || 'Wystąpił nieznany problem.',
  };
}

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const messageService = inject(MessageService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const { summary, detail } = resolveErrorData(error);

      messageService.add({
        severity: 'error',
        summary,
        detail,
        life: 5000,
      });

      return throwError(() => error);
    }),
  );
};
