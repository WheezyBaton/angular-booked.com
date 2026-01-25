import { ApplicationConfig, provideBrowserGlobalErrorListeners, LOCALE_ID } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { registerLocaleData, DatePipe } from '@angular/common';
import localePl from '@angular/common/locales/pl';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { MessageService, ConfirmationService } from 'primeng/api';
import { routes } from './app.routes';
import { definePreset } from '@primeuix/themes';
import { httpErrorInterceptor } from './core/interceptors/http-error.interceptor';

const myPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#f0f6ff',
      100: '#e0f2fe',
      200: '#bae6fd',
      300: '#7dd3fc',
      400: '#38bdf8',
      500: '#003580',
      600: '#002a66',
      700: '#001f4d',
      800: '#075985',
      900: '#0c4a6e',
      950: '#082f49',
    },
    focusRing: {
      width: '2px',
      style: 'solid',
      color: '{primary.color}',
      offset: '2px',
    },
  },
});

registerLocaleData(localePl);

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: LOCALE_ID, useValue: 'pl' },
    provideBrowserGlobalErrorListeners(),
    providePrimeNG({
      theme: {
        preset: myPreset,
      },
    }),
    provideHttpClient(withInterceptors([authInterceptor, httpErrorInterceptor])),
    provideRouter(routes, withComponentInputBinding()),
    MessageService,
    ConfirmationService,
    DatePipe,
  ],
};
