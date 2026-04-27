import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Breadcrumb } from 'primeng/breadcrumb';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { MenuItem } from 'primeng/api';
import { HttpParams } from '@angular/common/http';

import { ApiService } from '../core/services/api.service';
import { AuthService } from '../core/services/auth.service';
import type { Pago } from '../core/models/pago.model';
import type {
  TransactionHistoryItem,
  TransactionHistoryResponse,
} from '../core/models/transaction-history.model';
import { CurrencyCopPipe } from '../shared/pipes/currency-cop.pipe';
import { BadgeEstado } from '../shared/atoms/badge-estado/badge-estado';

/**
 * Componente de Historial de Pagos.
 *
 * Consulta el endpoint:
 *   GET /transaction-history?documentType=CC&identificationNumber=...&company=...
 *
 * Respuesta del backend:
 * {
 *   resultCode: 1,
 *   message: "...",
 *   data: {
 *     total: 151,
 *     data: [{ transactionId, amount, paymentMethod, authorizationCode, statusDescription, creationDate }]
 *   },
 *   timestamp: "...",
 *   error: false,
 *   success: true
 * }
 *
 * Valida: Requerimientos 9.1–9.8, 14.5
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
export class HistorialPagos implements OnInit {
  private readonly apiService = inject(ApiService);
  private readonly authService = inject(AuthService);

  /**
   * Flag para usar data mock mientras el backend no está disponible.
   * Cambiar a `false` cuando el backend vuelva a estar arriba.
   */
  private readonly useMock = false;

  /** Registros de pagos mostrados en la tabla. */
  protected readonly pagos = signal<Pago[]>([]);

  /** Todos los pagos cargados (para filtrado local por referencia). */
  private allPagos: Pago[] = [];

  /** Valor del campo de búsqueda por referencia. */
  protected readonly searchRef = signal('');

  /** Indica si se está cargando data del backend. */
  protected readonly loading = signal(false);

  /** Total de registros reportado por el backend. */
  protected readonly totalRegistros = signal(0);

  /** Home item del breadcrumb. */
  protected readonly breadcrumbHome: MenuItem = {
    icon: 'pi pi-home',
    routerLink: '/dashboard',
  };

  /** Items del breadcrumb de navegación. */
  protected readonly breadcrumbItems = signal<MenuItem[]>([
    { label: 'Historial de pagos' },
  ]);

  ngOnInit(): void {
    this.cargarHistorial();
  }

  /**
   * Carga el historial de transacciones.
   * Si useMock es true, carga data mock local.
   * Si useMock es false, consulta el endpoint real del backend.
   */
  protected cargarHistorial(): void {
    if (this.useMock) {
      this.cargarMock();
      return;
    }

    this.cargarDesdeBackend();
  }

  /**
   * Carga data mock simulando la respuesta del backend.
   * Usar mientras el backend no está disponible.
   */
  private cargarMock(): void {
    const mockItems: TransactionHistoryItem[] = [
      { transactionId: 15001744, amount: 2401245, paymentMethod: 'Pago Tarjeta', authorizationCode: '****3624', statusDescription: 'APROBADO', creationDate: '06/04/2026' },
      { transactionId: 15001486, amount: 1583750, paymentMethod: 'Codigo de barras', authorizationCode: null, statusDescription: 'APROBADO', creationDate: '23/10/2025' },
      { transactionId: 15001484, amount: 3250000, paymentMethod: 'Pago Tarjeta', authorizationCode: '****8812', statusDescription: 'RECHAZADO', creationDate: '23/10/2025' },
      { transactionId: 15001483, amount: 750000, paymentMethod: 'Pago PSE', authorizationCode: '****4455', statusDescription: 'APROBADO', creationDate: '22/10/2025' },
      { transactionId: 15001482, amount: 4200000, paymentMethod: 'Pago Tarjeta', authorizationCode: null, statusDescription: 'APROBADO', creationDate: '20/10/2025' },
      { transactionId: 15001481, amount: 1264661, paymentMethod: 'Pago Tarjeta', authorizationCode: '****9901', statusDescription: 'APROBADO', creationDate: '18/10/2025' },
      { transactionId: 15001480, amount: 890000, paymentMethod: 'Pago PSE', authorizationCode: '****0776', statusDescription: 'RECHAZADO', creationDate: '15/10/2025' },
      { transactionId: 15001336, amount: 238714, paymentMethod: 'Pago PSE', authorizationCode: '****0776', statusDescription: 'APROBADO', creationDate: '10/10/2025' },
      { transactionId: 15001220, amount: 5500000, paymentMethod: 'Codigo de barras', authorizationCode: null, statusDescription: 'APROBADO', creationDate: '05/10/2025' },
      { transactionId: 15001105, amount: 1750000, paymentMethod: 'Pago Tarjeta', authorizationCode: '****2233', statusDescription: 'APROBADO', creationDate: '01/10/2025' },
    ];

    this.totalRegistros.set(mockItems.length);
    this.allPagos = mockItems.map((item) => this.mapToPago(item));
    this.pagos.set(this.allPagos);
  }

  /**
   * Carga el historial desde el endpoint real del backend.
   * Endpoint: GET /transaction-history?documentType=CC&identificationNumber=...&company=...
   */
  private cargarDesdeBackend(): void {
    const user = this.authService.user();

    const params = new HttpParams()
      .set('documentType', 'CC')
      .set('identificationNumber', user?.nit?.replace(/[.\-]/g, '') ?? '')
      .set('company', user?.empresa ?? '');

    this.loading.set(true);

    this.apiService
      .get<TransactionHistoryResponse>('/transaction-history', params)
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.totalRegistros.set(response.data.total);
            this.allPagos = response.data.data.map((item) => this.mapToPago(item));
            this.pagos.set(this.allPagos);
          } else {
            this.pagos.set([]);
            this.allPagos = [];
          }
          this.loading.set(false);
        },
        error: () => {
          this.pagos.set([]);
          this.allPagos = [];
          this.totalRegistros.set(0);
          this.loading.set(false);
        },
      });
  }

  /**
   * Filtra los pagos cargados por referencia (filtrado local).
   * Busca en transactionId (como string) y authorizationCode.
   * Si el campo está vacío, muestra todos los pagos.
   */
  protected buscarPorReferencia(): void {
    const termino = this.searchRef().trim().toLowerCase();

    if (!termino) {
      this.pagos.set(this.allPagos);
      return;
    }

    this.pagos.set(
      this.allPagos.filter((p) =>
        p.referencia.toLowerCase().includes(termino) ||
        p.autorizacionCus.toLowerCase().includes(termino),
      ),
    );
  }

  /**
   * Descarga el comprobante de pago para una fila específica.
   * @param pago Registro de pago a descargar.
   */
  protected descargarComprobante(pago: Pago): void {
    this.apiService
      .get<Blob>(`/transaction-history/${pago.id}/comprobante`)
      .subscribe((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `comprobante-${pago.referencia}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
      });
  }

  /**
   * Mapea un item de la respuesta del backend al modelo Pago del frontend.
   *
   * Backend → Frontend:
   *   transactionId      → id (string), referencia
   *   amount             → valor (redondeado a entero)
   *   paymentMethod      → metodoPago
   *   authorizationCode  → autorizacionCus (null → "N/A")
   *   statusDescription  → estado ('aprobado' | 'rechazado')
   *   creationDate       → fecha
   *
   * @param item Item de la respuesta del endpoint.
   * @returns Objeto Pago normalizado para la UI.
   */
  private mapToPago(item: TransactionHistoryItem): Pago {
    return {
      id: String(item.transactionId),
      fecha: item.creationDate,
      referencia: String(item.transactionId),
      autorizacionCus: item.authorizationCode ?? 'N/A',
      metodoPago: item.paymentMethod,
      valor: Math.round(item.amount),
      estado: this.mapEstado(item.statusDescription),
    };
  }

  /**
   * Mapea el statusDescription del backend al tipo union del frontend.
   * @param status Estado descriptivo del backend (e.g. "APROBADO", "RECHAZADO").
   * @returns 'aprobado' o 'rechazado'.
   */
  private mapEstado(status: string): 'aprobado' | 'rechazado' {
    const normalized = status.toUpperCase().trim();
    if (normalized === 'APROBADO' || normalized === 'APPROVED' || normalized === 'SUCCESS') {
      return 'aprobado';
    }
    return 'rechazado';
  }
}
