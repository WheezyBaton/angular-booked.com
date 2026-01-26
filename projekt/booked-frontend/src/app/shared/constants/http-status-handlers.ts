import { HttpStatusCode } from '@angular/common/http';
import { ErrorMessage } from '../../interfaces/shared/api/error-message';

export type ErrorHandlerFn = (backendMessage: string | null) => ErrorMessage;

export const STATUS_HANDLERS: Record<number, ErrorHandlerFn> = {
  [HttpStatusCode.BadRequest]: (msg) => ({
    summary: 'Błąd danych',
    detail: msg || 'Wprowadzono nieprawidłowe dane.',
  }),
  [HttpStatusCode.Unauthorized]: () => ({
    summary: 'Błąd autoryzacji',
    detail: 'Twoja sesja wygasła lub dane logowania są błędne.',
  }),
  [HttpStatusCode.Forbidden]: (msg) => ({
    summary: 'Odmowa dostępu',
    detail: msg || 'Nie masz uprawnień do wykonania tej akcji.',
  }),
  [HttpStatusCode.NotFound]: () => ({
    summary: 'Nie znaleziono',
    detail: 'Szukany zasób nie istnieje.',
  }),
  [HttpStatusCode.Conflict]: (msg) => ({
    summary: 'Konflikt',
    detail: msg || 'Operacja niemożliwa w obecnym stanie.',
  }),
  [HttpStatusCode.UnprocessableEntity]: (msg) => ({
    summary: 'Błąd walidacji',
    detail: msg || 'Formularz zawiera błędy.',
  }),
  [HttpStatusCode.InternalServerError]: () => ({
    summary: 'Problem techniczny',
    detail: 'Wystąpił wewnętrzny błąd serwera. Spróbuj później.',
  }),
  [HttpStatusCode.ServiceUnavailable]: () => ({
    summary: 'Serwis niedostępny',
    detail: 'Trwają prace konserwacyjne. Spróbuj później.',
  }),
};
