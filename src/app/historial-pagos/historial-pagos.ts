import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Breadcrumb } from 'primeng/breadcrumb';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { MenuItem } from 'primeng/api';

import { ApiService } from '../core/services/api.service';
import type { Pago } from '../core/models/pago.model';
import { CurrencyCopPipe } from '../shared/pipes/currency-cop.pipe';
import { BadgeEstado } from '../shared/atoms/badge-estado/badge-estado';

/**
 * Componente de Historial de Pagos.
 *
 * Muestra una tabla con el historial de pagos realizados por la empresa,
 * con búsqueda por referencia de pago, breadcrumb de navegación,
 * badge de estado y botón de descarga de comprobante por fila.
 *
 * Valida: Requerimientos 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8, 14.5
 */
@Component({
  selector: 'app-historial-pagos',
  imports: [
    FormsModule,
    Breadcrumb,
    InputText,
    TableModule,
    CurrencyCopPipe,
    BadgeEstado,
  ],
  templateUrl: './historial-pagos.html',
  styleUrl: './historial-pagos.scss',
})
export class HistorialPagos {
  private readonly apiService = inject(ApiService);

  /** Registros de pagos mostrados en la tabla. */
  protected readonly pagos = signal<Pago[]>([]);

  /** Valor del campo de búsqueda por referencia. */
  protected readonly searchRef = signal('');

  /** Home item del breadcrumb. */
  protected readonly breadcrumbHome: MenuItem = {
    icon: 'pi pi-home',
    routerLink: '/dashboard',
  };

  /** Items del breadcrumb de navegación. */
  protected readonly breadcrumbItems = signal<MenuItem[]>([
    { label: 'Historial de pagos' },
  ]);

  /**
   * Ejecuta la búsqueda de pagos por referencia.
   * Consume la API de historial de pagos a través del ApiService.
   */
  protected buscarPorReferencia(): void {
    const referencia = this.searchRef().trim();
    if (!referencia) {
      return;
    }

    this.apiService
      .get<Pago[]>('/historial-pagos', undefined)
      .subscribe((pagos) => {
        this.pagos.set(
          pagos.filter((p) => p.referencia.includes(referencia)),
        );
      });
  }

  /**
   * Descarga el comprobante de pago para una fila específica.
   * @param pago - Registro de pago a descargar.
   */
  protected descargarComprobante(pago: Pago): void {
    this.apiService
      .get<Blob>(`/historial-pagos/${pago.id}/comprobante`)
      .subscribe((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `comprobante-${pago.referencia}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
      });
  }
}
