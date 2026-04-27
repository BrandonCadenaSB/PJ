import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { By } from '@angular/platform-browser';

import { FinansegurosTable } from './finanseguros-table';
import type { Finanseguro } from '../../core/models/finanseguro.model';

/**
 * Unit tests para el sub-componente FinansegurosTable.
 *
 * Verifica renderizado de columnas, enmascaramiento de datos sensibles
 * (número de crédito y cuenta receptora) con MaskDataPipe, formato
 * de valor con CurrencyCopPipe, badge de estado y estado vacío.
 *
 * Validates: Requirements 7.5, 7.6, 12.1, 12.2
 */

/** Datos mock de finanseguros para los tests. */
const MOCK_FINANSEGUROS: Finanseguro[] = [
  {
    id: '1',
    numeroCredito: '123456789012',
    ramo: 'Vida',
    fechaVencimiento: '2025-12-31',
    valor: 2000000,
    estado: 'vigente',
    cuentaReceptora: '9876543210',
  },
  {
    id: '2',
    numeroCredito: '998877665544',
    ramo: 'Generales',
    fechaVencimiento: '2025-06-15',
    valor: 750000,
    estado: 'vencida',
    cuentaReceptora: '1122334455',
  },
];

/**
 * Wrapper component to provide the required input signal
 * for testing FinansegurosTable.
 */
@Component({
  imports: [FinansegurosTable],
  template: `<app-finanseguros-table [finanseguros]="data()" />`,
})
class TestHostComponent {
  readonly data = signal<Finanseguro[]>([]);
}

describe('FinansegurosTable', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  // --- Column headers ---

  it('should render table with correct column headers', () => {
    // Given / When
    const headers = fixture.debugElement.queryAll(By.css('p-table th'));
    const headerTexts = headers.map((h) => h.nativeElement.textContent.trim());

    // Then
    expect(headerTexts).toEqual([
      'Número de crédito',
      'Ramo',
      'Fecha de vencimiento',
      'Valor',
      'Estado',
      'Cuenta receptora',
    ]);
  });

  // --- Empty state ---

  it('should show empty message when no finanseguros are provided', () => {
    // Given / When
    const emptyMsg = fixture.debugElement.query(By.css('.finanseguros-table__vacio'));

    // Then
    expect(emptyMsg).toBeTruthy();
    expect(emptyMsg.nativeElement.textContent.trim()).toContain(
      'No se encontraron finanseguros',
    );
  });

  // --- Data rendering ---

  it('should render rows when finanseguros are provided', () => {
    // Given
    host.data.set(MOCK_FINANSEGUROS);
    fixture.detectChanges();

    // When
    const rows = fixture.debugElement.queryAll(By.css('p-table tbody tr'));

    // Then
    expect(rows.length).toBe(2);
  });

  // --- Masked credit number (Requirement 12.2) ---

  it('should mask the credit number showing only last 4 digits', () => {
    // Given
    host.data.set([MOCK_FINANSEGUROS[0]]);
    fixture.detectChanges();

    // When
    const cells = fixture.debugElement.queryAll(By.css('p-table tbody td'));
    const creditoCell = cells[0]; // 1st column: Número de crédito

    // Then — "123456789012" → "********9012"
    expect(creditoCell.nativeElement.textContent.trim()).toBe('********9012');
  });

  // --- Masked receiving account (Requirement 12.1) ---

  it('should mask the receiving account showing only last 4 digits', () => {
    // Given
    host.data.set([MOCK_FINANSEGUROS[0]]);
    fixture.detectChanges();

    // When
    const cells = fixture.debugElement.queryAll(By.css('p-table tbody td'));
    const cuentaCell = cells[5]; // 6th column: Cuenta receptora

    // Then — "9876543210" → "******3210"
    expect(cuentaCell.nativeElement.textContent.trim()).toBe('******3210');
  });

  // --- CurrencyCopPipe (Requirement 7.5) ---

  it('should format valor column with CurrencyCopPipe', () => {
    // Given
    host.data.set([MOCK_FINANSEGUROS[0]]);
    fixture.detectChanges();

    // When
    const cells = fixture.debugElement.queryAll(By.css('p-table tbody td'));
    const valorCell = cells[3]; // 4th column: Valor

    // Then — 2000000 → "$2.000.000"
    expect(valorCell.nativeElement.textContent.trim()).toContain('2.000.000');
  });

  // --- BadgeEstado ---

  it('should render BadgeEstado for each finanseguro row', () => {
    // Given
    host.data.set(MOCK_FINANSEGUROS);
    fixture.detectChanges();

    // When
    const badges = fixture.debugElement.queryAll(By.css('app-badge-estado'));

    // Then
    expect(badges).toHaveLength(2);
  });

  it('should map "vigente" estado to "aprobado" badge', () => {
    // Given
    host.data.set([MOCK_FINANSEGUROS[0]]); // estado: 'vigente'
    fixture.detectChanges();

    // When
    const badge = fixture.debugElement.query(By.css('app-badge-estado'));

    // Then
    expect(badge.componentInstance.estado()).toBe('aprobado');
  });

  it('should map "vencida" estado to "rechazado" badge', () => {
    // Given
    host.data.set([MOCK_FINANSEGUROS[1]]); // estado: 'vencida'
    fixture.detectChanges();

    // When
    const badge = fixture.debugElement.query(By.css('app-badge-estado'));

    // Then
    expect(badge.componentInstance.estado()).toBe('rechazado');
  });

  // --- Ramo and fecha columns ---

  it('should render ramo and fecha de vencimiento correctly', () => {
    // Given
    host.data.set([MOCK_FINANSEGUROS[0]]);
    fixture.detectChanges();

    // When
    const cells = fixture.debugElement.queryAll(By.css('p-table tbody td'));
    const ramoCell = cells[1];
    const fechaCell = cells[2];

    // Then
    expect(ramoCell.nativeElement.textContent.trim()).toBe('Vida');
    expect(fechaCell.nativeElement.textContent.trim()).toBe('2025-12-31');
  });

  // --- Sortable columns ---

  it('should have sortable column headers', () => {
    // Given / When
    const sortIcons = fixture.debugElement.queryAll(By.css('p-sortIcon'));

    // Then
    expect(sortIcons.length).toBe(6);
  });

  // --- Data-testid ---

  it('should have data-testid attribute on the table', () => {
    // Given / When
    const table = fixture.debugElement.query(By.css('[data-testid="finanseguros-table"]'));

    // Then
    expect(table).toBeTruthy();
  });
});
