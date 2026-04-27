import { Component, inject, signal } from '@angular/core';
import { Carousel } from 'primeng/carousel';

import { AuthService } from '../core/services/auth.service';
import { QuickAccessItem, PromoCard } from '../core/models';
import { CardAcceso } from '../shared/molecules/card-acceso/card-acceso';

/**
 * Página principal (Home) del Portal Empresas.
 *
 * Muestra el nombre de empresa y NIT del usuario autenticado,
 * tres tarjetas de acceso rápido a módulos principales y
 * un carrusel promocional "Impulsa tu gestión" con PrimeNG Carousel.
 *
 * Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 13.1, 13.3
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CardAcceso, Carousel],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly authService = inject(AuthService);

  /** Datos del usuario autenticado (empresa, NIT, nombre). */
  protected readonly user = this.authService.user;

  /** Tarjetas de acceso rápido a los módulos principales. */
  protected readonly quickAccessCards = signal<QuickAccessItem[]>([
    {
      titulo: 'Cartera',
      descripcion: 'Consulta y paga tus pólizas',
      icono: 'pi pi-file',
      ruta: '/cartera',
    },
    {
      titulo: 'Transferencias',
      descripcion: 'Realiza transferencias',
      icono: 'pi pi-arrow-right-arrow-left',
      ruta: '/transferencias',
    },
    {
      titulo: 'Historial de pagos',
      descripcion: 'Consulta tus pagos',
      icono: 'pi pi-clock',
      ruta: '/historial-pagos',
    },
  ]);

  /** Tarjetas promocionales del carrusel "Impulsa tu gestión". */
  protected readonly promoCards = signal<PromoCard[]>([
    {
      id: 'promo-1',
      imagenUrl: 'assets/images/promo-seguros.jpg',
      titulo: 'Protege tu empresa',
      descripcion: 'Conoce nuestros planes de seguros empresariales con cobertura integral.',
      linkUrl: '/promociones/seguros-empresariales',
    },
    {
      id: 'promo-2',
      imagenUrl: 'assets/images/promo-ahorro.jpg',
      titulo: 'Ahorra con nosotros',
      descripcion: 'Descubre las opciones de ahorro e inversión para tu empresa.',
      linkUrl: '/promociones/ahorro-empresarial',
    },
    {
      id: 'promo-3',
      imagenUrl: 'assets/images/promo-digital.jpg',
      titulo: 'Gestión digital',
      descripcion: 'Administra tus pólizas y pagos desde cualquier lugar.',
      linkUrl: '/promociones/gestion-digital',
    },
  ]);

  /** Opciones responsive del carrusel PrimeNG. */
  protected readonly carouselResponsiveOptions = [
    { breakpoint: '1024px', numVisible: 1, numScroll: 1 },
  ];
}
