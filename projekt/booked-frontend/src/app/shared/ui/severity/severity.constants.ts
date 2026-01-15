import { PrimeNgSeverity } from './severity.types';

export const ROLE_SEVERITY_MAP: Record<string, PrimeNgSeverity> = {
  ADMIN: 'danger',
  OWNER: 'warn',
  CLIENT: 'success',
};

export const USER_ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrator',
  OWNER: 'Właściciel',
  CLIENT: 'Klient',
};

export const STATUS_SEVERITY_MAP: Record<string, PrimeNgSeverity> = {
  CONFIRMED: 'success',
  PAID: 'success',
  APPROVED: 'success',
  RESOLVED: 'success',
  PENDING: 'warn',
  CANCELLED: 'danger',
  REJECTED: 'danger',
  COMPLETED: 'info',
};

export const BOOKING_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Oczekująca',
  CONFIRMED: 'Potwierdzona',
  PAID: 'Opłacona',
  CANCELLED: 'Anulowana',
  COMPLETED: 'Zakończona',
};

export const PROPERTY_STATUS_LABELS: Record<string, string> = {
  APPROVED: 'Zatwierdzony',
  PENDING: 'Oczekuje na weryfikację',
  REJECTED: 'Odrzucony',
};

export const REPORT_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Oczekujące',
  RESOLVED: 'Rozwiązane',
  REJECTED: 'Odrzucone',
};
