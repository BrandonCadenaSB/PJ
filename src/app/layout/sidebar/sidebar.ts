import { Component, computed, inject, input, output, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { MenuItem } from '../../core/models/menu-item.model';

/**
 * Componente Sidebar: menú lateral colapsable con navegación jerárquica.
 *
 * Muestra secciones colapsables (e.g. "Recaudo") con subitems
 * y secciones de nivel superior (e.g. "Administración de usuarios").
 * Soporta colapso automático en pantallas < 1024px con botón toggle.
 *
 * @example
 * <app-sidebar
 *   [collapsed]="sidebarCollapsed()"
 *   (collapsedChange)="sidebarCollapsed.set($event)"
 * />
 *
 * Validates: Requirements 5.3, 5.4, 5.6, 13.1, 13.3, 14.4
 */
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  /** Indica si el sidebar está colapsado. */
  readonly collapsed = input(false);

  /** Emite cuando el estado colapsado cambia. */
  readonly collapsedChange = output<boolean>();

  /** Items del menú lateral con estructura jerárquica. */
  protected readonly menuItems = signal<MenuItem[]>([
    {
      label: 'Recaudo',
      expanded: true,
      children: [
        { label: 'Cartera', route: '/cartera', icon: 'pi pi-file' },
        { label: 'Transferencias', route: '/transferencias', icon: 'pi pi-arrow-right-arrow-left' },
        { label: 'Historial de pagos', route: '/historial-pagos', icon: 'pi pi-clock' },
      ],
    },
    { label: 'Administración de usuarios', route: '/admin-usuarios', icon: 'pi pi-users' },
  ]);

  /** Label del botón toggle según el estado colapsado. */
  protected readonly toggleLabel = computed(() =>
    this.collapsed() ? 'Expandir menú lateral' : 'Contraer menú lateral'
  );

  constructor() {
    this.setupResponsiveListener();
  }

  /** Alterna el estado colapsado del sidebar. */
  protected toggleCollapsed(): void {
    this.collapsedChange.emit(!this.collapsed());
  }

  /** Alterna la expansión de una sección con hijos. */
  protected toggleSection(item: MenuItem): void {
    item.expanded = !item.expanded;
  }

  /**
   * Configura un listener de media query para colapsar
   * automáticamente el sidebar en pantallas < 1024px.
   * Solo se ejecuta en el navegador (no en SSR).
   */
  private setupResponsiveListener(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const window = this.document.defaultView;
    if (!window) {
      return;
    }

    const mediaQuery = window.matchMedia('(max-width: 1023px)');

    /** Colapsar si la pantalla es menor a 1024px al iniciar. */
    if (mediaQuery.matches && !this.collapsed()) {
      this.collapsedChange.emit(true);
    }

    mediaQuery.addEventListener('change', (event: MediaQueryListEvent) => {
      if (event.matches && !this.collapsed()) {
        this.collapsedChange.emit(true);
      }
    });
  }
}
