import { Component, computed, input, output, signal } from '@angular/core';
import { TableModule } from 'primeng/table';
import { Checkbox } from 'primeng/checkbox';
import { Select } from 'primeng/select';
import { FormsModule } from '@angular/forms';

import type { Poliza } from '../../core/models/poliza.model';
import type { ColumnDef } from '../../core/models/column-def.model';
import { CurrencyCopPipe } from '../../shared/pipes/currency-cop.pipe';
import { serializeTableToCSV } from '../../shared/utils/table-serializer';

/**
 * Sub-componente: Tabla de pólizas con selección por checkbox.
 *
 * Muestra las pólizas en un PrimeNG `p-table` con columnas:
 * checkbox, número póliza (link verde), ramo, fecha vencimiento,
 * valor (CurrencyCopPipe), estado (badge con color).
 *
 * Soporta ordenamiento por cabecera, filtros en columnas,
 * selección individual y masiva, y descarga CSV.
 *
 * Responsive < 1024px: scroll horizontal.
 *
 * Validates: Requirements 8.1, 8.2, 8.3, 8.6, 8.7, 8.8
 */
@Component({
  selector: 'app-cartera-table',
  standalone: true,
  imports: [
    TableModule,
    Checkbox,
    Select,
    FormsModule,
    CurrencyCopPipe,
  ],
  templateUrl: './cartera-table.html',
  styleUrl: './cartera-table.scss',
})
export class CarteraTable {
  /** Lista de pólizas a mostrar en la tabla. */
  readonly polizas = input.required<Poliza[]>();

  /** Pólizas actualmente seleccionadas (two-way binding con padre). */
  readonly selectedPolizas = input<Poliza[]>([]);

  /** Emite cuando la selección de pólizas cambia. */
  readonly selectedPolizasChange = output<Poliza[]>();

  /** Selección interna sincronizada con el input. */
  protected readonly internalSelection = signal<Poliza[]>([]);

  /** Opciones del dropdown "Seleccionar todas las pólizas". */
  protected readonly seleccionOptions = signal([
    { label: 'Seleccionar todas las pólizas', value: 'all' },
    { label: 'Deseleccionar todas', value: 'none' },
  ]);

  /** Valor actual del dropdown de selección masiva. */
  protected seleccionDropdownValue: string | null = null;

  /** Definiciones de columna para la tabla y el serializador CSV. */
  protected readonly columns: ColumnDef[] = [
    { field: 'numeroPoliza', header: 'Número póliza', sortable: true, filterable: true },
    { field: 'ramo', header: 'Ramo', sortable: true, filterable: true },
    { field: 'fechaVencimiento', header: 'Fecha vencimiento', sortable: true, filterable: true },
    { field: 'valor', header: 'Valor', sortable: true, filterable: false, pipe: 'currencyCop' },
    { field: 'estado', header: 'Estado', sortable: true, filterable: true },
  ];

  /** Mapa de severidad para estados de póliza. */
  protected readonly estadoSeverityMap: Record<string, string> = {
    vigente: 'success',
    vencida: 'warn',
    cancelada: 'danger',
  };

  /** Mapa de labels para estados de póliza. */
  protected readonly estadoLabelMap: Record<string, string> = {
    vigente: 'Vigente',
    vencida: 'Vencida',
    cancelada: 'Cancelada',
  };

  /** Indica si todas las pólizas visibles están seleccionadas. */
  protected readonly allSelected = computed(() => {
    const polizas = this.polizas();
    const selected = this.internalSelection();
    return polizas.length > 0 && selected.length === polizas.length;
  });

  /**
   * Maneja el cambio de selección individual por checkbox.
   * Sincroniza la selección interna y emite el cambio al padre.
   *
   * @param poliza - Póliza cuyo checkbox cambió.
   * @param checked - Nuevo estado del checkbox.
   */
  protected onRowSelect(poliza: Poliza, checked: boolean): void {
    const current = [...this.internalSelection()];

    if (checked) {
      if (!current.find((p) => p.id === poliza.id)) {
        current.push(poliza);
      }
    } else {
      const index = current.findIndex((p) => p.id === poliza.id);
      if (index >= 0) {
        current.splice(index, 1);
      }
    }

    this.internalSelection.set(current);
    this.selectedPolizasChange.emit(current);
  }

  /**
   * Verifica si una póliza está seleccionada.
   *
   * @param poliza - Póliza a verificar.
   * @returns true si la póliza está en la selección actual.
   */
  protected isSelected(poliza: Poliza): boolean {
    return this.internalSelection().some((p) => p.id === poliza.id);
  }

  /**
   * Maneja el cambio del dropdown de selección masiva.
   * Selecciona o deselecciona todas las pólizas visibles.
   *
   * @param value - Valor seleccionado ('all' o 'none').
   */
  protected onSeleccionMasiva(value: string | null): void {
    if (value === 'all') {
      const all = [...this.polizas()];
      this.internalSelection.set(all);
      this.selectedPolizasChange.emit(all);
    } else if (value === 'none') {
      this.internalSelection.set([]);
      this.selectedPolizasChange.emit([]);
    }
    this.seleccionDropdownValue = null;
  }

  /**
   * Descarga los datos visibles de la tabla en formato CSV.
   * Usa el serializador de tabla para generar el archivo.
   */
  protected descargarCSV(): void {
    const data = this.polizas();
    const csv = serializeTableToCSV(data as unknown as Record<string, unknown>[], this.columns);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'polizas.csv';
    link.click();
    URL.revokeObjectURL(url);
  }
}
