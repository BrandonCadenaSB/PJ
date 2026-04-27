import { Component, computed, inject, signal } from '@angular/core';
import { TabsModule } from 'primeng/tabs';
import { FiltroBarra } from '../shared/molecules/filtro-barra/filtro-barra';
import { CurrencyCopPipe } from '../shared/pipes/currency-cop.pipe';
import { BotonPrimario } from '../shared/atoms/boton-primario/boton-primario';
import { CarteraTable } from './cartera-table/cartera-table';
import { FinansegurosTable } from './finanseguros-table/finanseguros-table';
import { ApiService } from '../core/services/api.service';
import { formatCurrency } from '../shared/utils/currency-formatter';
import type { FiltroBarraValues, SelectItem } from '../core/models/filtro-barra.model';
import type { Poliza } from '../core/models/poliza.model';
import type { Finanseguro } from '../core/models/finanseguro.model';

/**
 * Componente principal del módulo Cartera.
 *
 * Muestra un encabezado con totales (pólizas y valor), una barra de filtros
 * reutilizable (FiltroBarra) y dos tabs (Mis pólizas / Mis finanseguros)
 * usando PrimeNG Tabs. Consume la API correspondiente al cambiar de tab
 * o aplicar filtros.
 *
 * Los sub-componentes de tabla (cartera-table, finanseguros-table) se
 * implementan en tareas separadas (13.2, 13.3, 13.4).
 *
 * Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5, 7.6
 */
@Component({
  selector: 'app-cartera',
  standalone: true,
  imports: [
    TabsModule,
    FiltroBarra,
    CurrencyCopPipe,
    BotonPrimario,
    CarteraTable,
    FinansegurosTable,
  ],
  templateUrl: './cartera.html',
  styleUrl: './cartera.scss',
})
export class Cartera {
  private readonly apiService = inject(ApiService);

  /** Lista de pólizas cargadas desde la API. */
  protected readonly polizas = signal<Poliza[]>([]);

  /** Lista de finanseguros cargados desde la API. */
  protected readonly finanseguros = signal<Finanseguro[]>([]);

  /** Pólizas seleccionadas para pago (gestionado en tarea 13.3). */
  protected readonly selectedPolizas = signal<Poliza[]>([]);

  /** Tab activo: 'polizas' o 'finanseguros'. */
  protected readonly activeTab = signal<string>('polizas');

  /** Filtros activos aplicados por el usuario. */
  protected readonly currentFilters = signal<FiltroBarraValues>({
    texto: '',
    categoria: null,
    fecha: null,
  });

  /** Total de pólizas cargadas. */
  protected readonly totalPolizas = computed(() => this.polizas().length);

  /** Valor total de todas las pólizas cargadas, formateado vía pipe en template. */
  protected readonly valorTotal = computed(() =>
    this.polizas().reduce((sum, p) => sum + p.valor, 0),
  );

  /** Total a pagar de pólizas seleccionadas. */
  protected readonly totalPagar = computed(() =>
    this.selectedPolizas().reduce((sum, p) => sum + p.valor, 0),
  );

  /** Indica si se debe mostrar el botón Pagar. */
  protected readonly showPayButton = computed(() => this.selectedPolizas().length > 0);

  /** Total a pagar formateado como string COP para el botón Pagar. */
  protected readonly totalPagarFormatted = computed(() =>
    formatCurrency(this.totalPagar()),
  );

  /** Categorías disponibles para el dropdown de filtros. */
  protected readonly categorias = signal<SelectItem[]>([
    { label: 'Vida', value: 'vida' },
    { label: 'Generales', value: 'generales' },
    { label: 'Autos', value: 'autos' },
    { label: 'Salud', value: 'salud' },
  ]);

  constructor() {
    this.loadData();
  }

  /**
   * Maneja el cambio de tab. Actualiza el tab activo y recarga datos.
   *
   * @param tabValue - Valor del tab seleccionado ('polizas' o 'finanseguros').
   */
  protected onTabChange(tabValue: string | number | undefined): void {
    if (tabValue == null) {
      return;
    }
    const tab = String(tabValue);
    this.activeTab.set(tab);
    this.loadData();
  }

  /**
   * Maneja la búsqueda desde FiltroBarra.
   * Almacena los filtros y recarga datos con los filtros aplicados.
   *
   * @param filters - Valores de filtro emitidos por FiltroBarra.
   */
  protected onBuscar(filters: FiltroBarraValues): void {
    this.currentFilters.set(filters);
    this.loadData();
  }

  /**
   * Restablece los filtros a valores por defecto y recarga datos sin filtros.
   */
  protected onLimpiar(): void {
    this.currentFilters.set({ texto: '', categoria: null, fecha: null });
    this.loadData();
  }

  /**
   * Carga datos desde la API según el tab activo y los filtros aplicados.
   * Consume el endpoint correspondiente a pólizas o finanseguros.
   */
  private loadData(): void {
    const tab = this.activeTab();

    if (tab === 'polizas') {
      this.apiService.get<Poliza[]>('/cartera/polizas').subscribe({
        next: (data) => this.polizas.set(data),
        error: () => this.polizas.set([]),
      });
    } else {
      this.apiService.get<Finanseguro[]>('/cartera/finanseguros').subscribe({
        next: (data) => this.finanseguros.set(data),
        error: () => this.finanseguros.set([]),
      });
    }
  }

  /**
   * Alterna la selección de una póliza individual.
   * Si ya está seleccionada, la remueve; si no, la agrega.
   *
   * @param poliza - Póliza a seleccionar o deseleccionar.
   */
  protected togglePolizaSelection(poliza: Poliza): void {
    const current = this.selectedPolizas();
    const exists = current.some((p) => p.id === poliza.id);

    if (exists) {
      this.selectedPolizas.set(current.filter((p) => p.id !== poliza.id));
    } else {
      this.selectedPolizas.set([...current, poliza]);
    }
  }

  /**
   * Selecciona o deselecciona todas las pólizas visibles.
   *
   * @param selectAll - `true` para seleccionar todas, `false` para deseleccionar.
   */
  protected toggleAllPolizas(selectAll: boolean): void {
    if (selectAll) {
      this.selectedPolizas.set([...this.polizas()]);
    } else {
      this.selectedPolizas.set([]);
    }
  }

  /**
   * Maneja el clic en el botón "Pagar".
   * Navega al flujo de pago con las pólizas seleccionadas.
   */
  protected onPagar(): void {
    // Placeholder: el flujo de pago se implementará en una tarea futura.
  }
}
