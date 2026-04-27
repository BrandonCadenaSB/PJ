import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { Layout } from './layout/layout';

/**
 * Configuración de rutas del Portal Empresas Seguros Bolívar.
 *
 * - `/login` es pública y carga LoginComponent de forma lazy.
 * - La ruta raíz usa Layout como componente padre, protegida con authGuard.
 * - Las rutas hijas (dashboard, cartera, transferencias, historial-pagos)
 *   se cargan de forma lazy para optimizar el bundle inicial.
 * - La ruta raíz redirige a `/dashboard`.
 * - Cualquier ruta no reconocida (`**`) redirige a `/dashboard`.
 *
 * Valida: Requerimientos 14.1, 14.2, 14.3, 1.4
 */
export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login').then(m => m.Login),
  },
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./dashboard/dashboard').then(m => m.Dashboard),
      },
      {
        path: 'cartera',
        loadComponent: () =>
          import('./cartera/cartera').then(m => m.Cartera),
      },
      {
        path: 'transferencias',
        loadComponent: () =>
          import('./transferencias/transferencias').then(
            m => m.Transferencias,
          ),
      },
      {
        path: 'historial-pagos',
        loadComponent: () =>
          import('./historial-pagos/historial-pagos').then(
            m => m.HistorialPagos,
          ),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
