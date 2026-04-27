import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { definePreset } from '@primeuix/styled';

import { routes } from './app.routes';
import { ENVIRONMENT } from './environments/environment';
import { environment } from './environments/environment.development';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { tenantInterceptor } from './core/interceptors/tenant.interceptor';
import { loadingInterceptor } from './core/interceptors/loading.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';

/**
 * Preset personalizado basado en Aura con tokens institucionales
 * de Seguros Bolívar. Sobreescribe la paleta primaria con verde
 * institucional y la paleta de superficie con tonos neutros.
 */
const SegurosBolivarPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#e8f5e9',
      100: '#c8e6c9',
      200: '#a5d6a7',
      300: '#81c784',
      400: '#66bb6a',
      500: '#1b7d3a',
      600: '#187033',
      700: '#145a2b',
      800: '#104d23',
      900: '#0d3f1c',
      950: '#0a3216',
    },
    colorScheme: {
      light: {
        primary: {
          color: '#1b7d3a',
          contrastColor: '#ffffff',
          hoverColor: '#145a2b',
          activeColor: '#104d23',
        },
        highlight: {
          background: '#e8f5e9',
          focusBackground: '#c8e6c9',
          color: '#1b7d3a',
          focusColor: '#145a2b',
        },
      },
    },
  },
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideHttpClient(
      withFetch(),
      withInterceptors([
        authInterceptor,
        tenantInterceptor,
        loadingInterceptor,
        errorInterceptor,
      ]),
    ),
    provideAnimationsAsync(),
    providePrimeNG({
      theme: {
        preset: SegurosBolivarPreset,
        options: {
          darkModeSelector: '.app-dark',
        },
      },
    }),
    { provide: ENVIRONMENT, useValue: environment },
  ],
};
