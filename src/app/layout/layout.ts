import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './header/header';
import { Sidebar } from './sidebar/sidebar';
import { Footer } from './footer/footer';

/**
 * Componente contenedor principal del portal.
 *
 * Gestiona la estructura visual con Header, Sidebar, Footer
 * y un área de contenido dinámico via RouterOutlet.
 * Controla el estado colapsado del sidebar mediante un signal.
 *
 * Validates: Requirements 5.1, 5.7
 */
@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, Header, Sidebar, Footer],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout {
  /** Controla si el sidebar está colapsado o expandido. */
  protected readonly sidebarCollapsed = signal(false);

  /** Alterna el estado del sidebar (colapsado/expandido). */
  protected onSidebarCollapsedChange(collapsed: boolean): void {
    this.sidebarCollapsed.set(collapsed);
  }
}
