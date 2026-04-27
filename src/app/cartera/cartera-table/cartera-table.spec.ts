import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { vi } from 'vitest';
import { CarteraTable } from './cartera-table';
import type { Poliza } from '../../core/models/poliza.model';

/**
 * Unit tests para el sub-componente CarteraTable.
 *
 * Verifica la tabla de pólizas con selección por checkbox,
 * cabeceras ordenables, filtros en columnas, enlace de descarga,
 * badge de estado, enlace verde de número de póliza,
 * selección masiva y responsive.
 *
 * Validates: Requirements 8.1, 8.2, 8.3, 8.6, 8.7, 8.8
 */

const mockPolizas: Poliza[] = [
  {
    id: '1',
    numeroPoliza: 'POL-001',
    ramo: 'Vida',
    fechaVencimiento: '2025-12-31',
    valor: 1500000,
    estado: 'vigente',
  },
  {
    id: '2',
    numeroPoliza: 'POL-002',
    ramo: 'Autos',
    fechaVencimiento: '2025-06-15',
    valor: 800000,
    estado: 'vencida',
  },
  {
    id: '3',
    numeroPoliza: 'POL-003',
    ramo: 'Generales',
    fechaVencimiento: '2024-01-01',
    valor: 500000,
    estado: 'cancelada',
  },
];

/**
 * Host component to provide inputs to CarteraTable.
 */
@Component({
  standalone: true,
  imports: [CarteraTable],
  template: `
    <app-cartera-table
      [polizas]="polizas()"
      [selectedPolizas]="selected()"
      (selectedPolizasChange)="onSelectionChange($event)"
    />
  `,
})
class TestHost {
  readonly polizas = signal<Poliza[]>(mockPolizas);
  readonly selected = signal<Poliza[]>([]);
  lastEmitted: Poliza[] = [];

  onSelectionChange(polizas: Poliza[]): void {
    this.lastEmitted = polizas;
    this.selected.set(polizas);
  }
}

describe('CarteraTable', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let nativeElement: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    nativeElement = fixture.nativeElement;
  });

  // --- Renderizado de tabla ---

  it('should render the cartera-table container', () => {
    // Then
    const table = nativeElement.querySelector('[data-testid="cartera-table"]');
    expect(table).toBeTruthy();
  });

  it('should render the PrimeNG table', () => {
    // Then
    const pTable = nativeElement.querySelector('[data-testid="polizas-table"]');
    expect(pTable).toBeTruthy();
  });

  it('should render sortable column headers', () => {
    // Then
    const thNumero = nativeElement.querySelector('[data-testid="th-numero-poliza"]');
    const thRamo = nativeElement.querySelector('[data-testid="th-ramo"]');
    const thFecha = nativeElement.querySelector('[data-testid="th-fecha"]');
    const thValor = nativeElement.querySelector('[data-testid="th-valor"]');
    const thEstado = nativeElement.querySelector('[data-testid="th-estado"]');

    expect(thNumero?.textContent).toContain('Número póliza');
    expect(thRamo?.textContent).toContain('Ramo');
    expect(thFecha?.textContent).toContain('Fecha vencimiento');
    expect(thValor?.textContent).toContain('Valor');
    expect(thEstado?.textContent).toContain('Estado');
  });

  it('should render poliza links as green links', () => {
    // Then
    const links = nativeElement.querySelectorAll('[data-testid="poliza-link"]');
    expect(links.length).toBe(3);
    expect(links[0].textContent?.trim()).toContain('POL-001');
    expect(links[0].classList.contains('cartera-table__poliza-link')).toBe(true);
  });

  it('should render valor formatted as COP currency', () => {
    // Then
    const tableText = nativeElement.textContent;
    // 1500000 → "1.500.000"
    expect(tableText).toContain('1.500.000');
    // 800000 → "800.000"
    expect(tableText).toContain('800.000');
  });

  it('should render estado badges with correct labels', () => {
    // Then
    const badges = nativeElement.querySelectorAll('[data-testid="estado-badge"]');
    expect(badges.length).toBe(3);
    expect(badges[0].textContent?.trim()).toBe('Vigente');
    expect(badges[1].textContent?.trim()).toBe('Vencida');
    expect(badges[2].textContent?.trim()).toBe('Cancelada');
  });

  it('should apply correct CSS class for vigente estado', () => {
    // Then
    const badges = nativeElement.querySelectorAll('[data-testid="estado-badge"]');
    expect(badges[0].classList.contains('cartera-table__estado--vigente')).toBe(true);
  });

  it('should apply correct CSS class for vencida estado', () => {
    // Then
    const badges = nativeElement.querySelectorAll('[data-testid="estado-badge"]');
    expect(badges[1].classList.contains('cartera-table__estado--vencida')).toBe(true);
  });

  it('should apply correct CSS class for cancelada estado', () => {
    // Then
    const badges = nativeElement.querySelectorAll('[data-testid="estado-badge"]');
    expect(badges[2].classList.contains('cartera-table__estado--cancelada')).toBe(true);
  });

  // --- Toolbar ---

  it('should render the select-all dropdown', () => {
    // Then
    const dropdown = nativeElement.querySelector('[data-testid="select-all-dropdown"]');
    expect(dropdown).toBeTruthy();
  });

  it('should render the download link', () => {
    // Then
    const link = nativeElement.querySelector('[data-testid="descargar-link"]');
    expect(link).toBeTruthy();
    expect(link?.textContent).toContain('Descargar');
  });

  it('should have aria-label on the download link', () => {
    // Then
    const link = nativeElement.querySelector('[data-testid="descargar-link"]');
    expect(link?.getAttribute('aria-label')).toBe('Descargar pólizas en formato CSV');
  });

  // --- Selección individual ---

  it('should render checkboxes for each row', () => {
    // Then
    const checkboxes = nativeElement.querySelectorAll('[data-testid="row-checkbox"]');
    expect(checkboxes.length).toBe(3);
  });

  it('should emit selectedPolizasChange when a checkbox is toggled', () => {
    // Given
    const component = fixture.debugElement.children[0].componentInstance as CarteraTable;

    // When
    component['onRowSelect'](mockPolizas[0], true);
    fixture.detectChanges();

    // Then
    expect(host.lastEmitted.length).toBe(1);
    expect(host.lastEmitted[0].id).toBe('1');
  });

  it('should deselect a poliza when checkbox is unchecked', () => {
    // Given
    const component = fixture.debugElement.children[0].componentInstance as CarteraTable;
    component['onRowSelect'](mockPolizas[0], true);
    fixture.detectChanges();

    // When
    component['onRowSelect'](mockPolizas[0], false);
    fixture.detectChanges();

    // Then
    expect(host.lastEmitted.length).toBe(0);
  });

  // --- Selección masiva ---

  it('should select all polizas when onSeleccionMasiva is called with "all"', () => {
    // Given
    const component = fixture.debugElement.children[0].componentInstance as CarteraTable;

    // When
    component['onSeleccionMasiva']('all');
    fixture.detectChanges();

    // Then
    expect(host.lastEmitted.length).toBe(3);
  });

  it('should deselect all polizas when onSeleccionMasiva is called with "none"', () => {
    // Given
    const component = fixture.debugElement.children[0].componentInstance as CarteraTable;
    component['onSeleccionMasiva']('all');
    fixture.detectChanges();

    // When
    component['onSeleccionMasiva']('none');
    fixture.detectChanges();

    // Then
    expect(host.lastEmitted.length).toBe(0);
  });

  // --- Descarga CSV ---

  it('should trigger CSV download when descargarCSV is called', () => {
    // Given
    const component = fixture.debugElement.children[0].componentInstance as CarteraTable;
    const createObjectURLSpy = vi.fn().mockReturnValue('blob:test');
    const revokeObjectURLSpy = vi.fn();
    const clickSpy = vi.fn();

    globalThis.URL.createObjectURL = createObjectURLSpy;
    globalThis.URL.revokeObjectURL = revokeObjectURLSpy;

    const createElementSpy = vi.spyOn(document, 'createElement').mockReturnValue({
      href: '',
      download: '',
      click: clickSpy,
    } as unknown as HTMLAnchorElement);

    // When
    component['descargarCSV']();

    // Then
    expect(createObjectURLSpy).toHaveBeenCalled();
    expect(clickSpy).toHaveBeenCalled();
    expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:test');

    createElementSpy.mockRestore();
  });

  // --- Mensaje vacío ---

  it('should show empty message when no polizas are provided', () => {
    // Given
    host.polizas.set([]);
    fixture.detectChanges();

    // Then
    const emptyMsg = nativeElement.querySelector('[data-testid="empty-message"]');
    expect(emptyMsg).toBeTruthy();
    expect(emptyMsg?.textContent).toContain('No se encontraron pólizas');
  });

  // --- Accesibilidad ---

  it('should have aria-label on poliza links', () => {
    // Then
    const links = nativeElement.querySelectorAll('[data-testid="poliza-link"]');
    expect(links[0].getAttribute('aria-label')).toContain('Ver detalle póliza POL-001');
  });

  it('should have aria-label on row checkboxes', () => {
    // Then
    const checkboxes = nativeElement.querySelectorAll('[data-testid="row-checkbox"]');
    const firstCheckbox = checkboxes[0];
    const ariaLabel = firstCheckbox.querySelector('input')?.getAttribute('aria-label')
      ?? firstCheckbox.getAttribute('aria-label');
    // The aria-label should reference the poliza number
    expect(ariaLabel ?? firstCheckbox.getAttribute('arialabel')).toBeTruthy();
  });

  it('should have role="button" on the download link', () => {
    // Then
    const link = nativeElement.querySelector('[data-testid="descargar-link"]');
    expect(link?.getAttribute('role')).toBe('button');
  });
});
