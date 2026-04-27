import { Component, input } from '@angular/core';
import { TableModule } from 'primeng/table';

import type { Finanseguro } from '../../core/models/finanseguro.model';
import { CurrencyCopPipe } from '../../shared/pipes/currency-cop.pipe';
import { MaskDataPipe } from '../../shared/pipes/mask-data.pipe';
import { BadgeEstado } from '../../shared/atoms/badge-estado/badge-estado';

/**
 * Sub-componente de tabla para finanseguros dentro del módulo Cartera.
 *
 * Muestra los finanseguros del usuario en una tabla PrimeNG con columnas:
 * número de crédito (enmascarado), ramo, fecha de vencimiento, valor (COP),
 * estado (badge) y cuenta receptora (enmascarada).
 *
 * Los datos sensibles (número de crédito y cuenta receptora) se enmascaran
 * con MaskDataPipe mostrando solo los últimos 4 caracteres.
 *
 * Valida: Requerimientos 7.5, 7.6, 12.1, 12.2
 */
@Component({
  selector: 'app-finanseguros-table',
  imports: [
    TableModule,
    CurrencyCopPipe,
    MaskDataPipe,
    BadgeEstado,
  ],
  templateUrl: './finanseguros-table.html',
  styleUrl: './finanseguros-table.scss',
})
export class FinansegurosTable {
  /** Lista de finanseguros a mostrar en la tabla. */
  readonly finanseguros = input.required<Finanseguro[]>();
}
