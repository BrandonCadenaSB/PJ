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

  /**
   * Flag para usar data mock mientras el backend no está disponible.
   * Cambiar a `false` cuando el backend vuelva a estar arriba.
   */
  private readonly useMock = true;

  /** Lista de pólizas cargadas desde la API. */
  protected readonly polizas = signal<Poliza[]>([]);

  /** Lista de finanseguros cargados desde la API. */
  protected readonly finanseguros = signal<Finanseguro[]>([]);

  /** Pólizas seleccionadas para pago. */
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
   * @param tabValue Valor del tab seleccionado ('polizas' o 'finanseguros').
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
   * @param filters Valores de filtro emitidos por FiltroBarra.
   */
  protected onBuscar(filters: FiltroBarraValues): void {
    this.currentFilters.set(filters);
    this.loadData();
  }

  /** Restablece los filtros a valores por defecto y recarga datos sin filtros. */
  protected onLimpiar(): void {
    this.currentFilters.set({ texto: '', categoria: null, fecha: null });
    this.loadData();
  }

  /**
   * Carga datos según el tab activo.
   * Si useMock es true, carga data mock local.
   * Si useMock es false, consulta el endpoint real del backend.
   */
  private loadData(): void {
    if (this.useMock) {
      this.loadMockData();
      return;
    }

    this.loadFromBackend();
  }

  /** Carga data mock local para desarrollo sin backend. */
  private loadMockData(): void {
    const tab = this.activeTab();

    if (tab === 'polizas') {
      this.polizas.set(MOCK_POLIZAS);
    } else {
      this.finanseguros.set(MOCK_FINANSEGUROS);
    }
  }

  /** Carga datos desde el endpoint real del backend. */
  private loadFromBackend(): void {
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

// =============================================================================
// Data mock para desarrollo sin backend
// Cambiar useMock a false cuando el backend esté disponible
// =============================================================================

const MOCK_POLIZAS: Poliza[] = [
  { id: '1', categoria: 'Autos', polizaPrincipal: '15678934097', poliza: '09865323456', documentoAsegurado: '1032678543', consecutivo: '23456789', inicioVigencia: '12/03/2023', valor: 450000 },
  { id: '2', categoria: 'Vida', polizaPrincipal: '15678934097', poliza: '09865323456', documentoAsegurado: '1031678543', consecutivo: '23456789', inicioVigencia: '14/03/2023', valor: 450000 },
  { id: '3', categoria: 'Salud', polizaPrincipal: '15678934097', poliza: '09865323456', documentoAsegurado: '1031678543', consecutivo: '23456789', inicioVigencia: '14/03/2023', valor: 450000 },
  { id: '4', categoria: 'Autos', polizaPrincipal: '15678934097', poliza: '09865323456', documentoAsegurado: '1031678543', consecutivo: '23456789', inicioVigencia: '14/03/2023', valor: 450000 },
  { id: '5', categoria: 'Vida', polizaPrincipal: '15678934097', poliza: '09865323456', documentoAsegurado: '1031678543', consecutivo: '23456789', inicioVigencia: '14/03/2023', valor: 450000 },
  { id: '6', categoria: 'Generales', polizaPrincipal: '22345678901', poliza: '11223344556', documentoAsegurado: '1098765432', consecutivo: '34567890', inicioVigencia: '01/06/2023', valor: 1250000 },
  { id: '7', categoria: 'Autos', polizaPrincipal: '33456789012', poliza: '22334455667', documentoAsegurado: '1076543210', consecutivo: '45678901', inicioVigencia: '15/08/2023', valor: 780000 },
  { id: '8', categoria: 'Salud', polizaPrincipal: '44567890123', poliza: '33445566778', documentoAsegurado: '1054321098', consecutivo: '56789012', inicioVigencia: '20/11/2023', valor: 2100000 },
];

const MOCK_FINANSEGUROS: Finanseguro[] = [
  { id: '1', numeroCredito: '123456789012', ramo: 'Vida', fechaVencimiento: '2025-12-31', valor: 2000000, estado: 'vigente', cuentaReceptora: '9876543210' },
  { id: '2', numeroCredito: '998877665544', ramo: 'Generales', fechaVencimiento: '2025-06-15', valor: 750000, estado: 'vencida', cuentaReceptora: '1122334455' },
  { id: '3', numeroCredito: '556677889900', ramo: 'Autos', fechaVencimiento: '2026-02-28', valor: 1350000, estado: 'vigente', cuentaReceptora: '6677889900' },
  { id: '4', numeroCredito: '112233445566', ramo: 'Vida', fechaVencimiento: '2025-10-15', valor: 4200000, estado: 'vigente', cuentaReceptora: '3344556677' },
  { id: '5', numeroCredito: '778899001122', ramo: 'Salud', fechaVencimiento: '2025-07-20', valor: 890000, estado: 'vencida', cuentaReceptora: '5566778899' },
];
