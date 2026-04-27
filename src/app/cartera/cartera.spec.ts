import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { Cartera } from './cartera';
import { ENVIRONMENT } from '../environments/environment';

/**
 * Polyfill de ResizeObserver para jsdom (requerido por PrimeNG TabList).
 */
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  } as unknown as typeof globalThis.ResizeObserver;
}

/**
 * Polyfill de matchMedia para jsdom (requerido por PrimeNG).
 */
if (typeof window.matchMedia === 'undefined') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

/**
 * Unit tests para el componente Cartera (vista principal).
 *
 * Verifica el encabezado con totales, integración de FiltroBarra,
 * tabs PrimeNG, consumo de API al cambiar tab o aplicar filtros,
 * y el botón "Limpiar filtros".
 *
 * Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5, 7.6
 */

const mockEnvironment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/api/v1',
  tenantId: 'test-tenant',
  recaptchaSiteKey: 'test-key',
  features: { transferencias: false, adminUsuarios: false },
};

const mockPolizas = [
  { id: '1', numeroPoliza: 'POL-001', ramo: 'Vida', fechaVencimiento: '2025-12-31', valor: 1500000, estado: 'vigente' as const },
  { id: '2', numeroPoliza: 'POL-002', ramo: 'Autos', fechaVencimiento: '2025-06-15', valor: 800000, estado: 'vencida' as const },
];

const mockFinanseguros = [
  { id: '1', numeroCredito: '123456789012', ramo: 'Vida', fechaVencimiento: '2025-12-31', valor: 2000000, estado: 'vigente' as const, cuentaReceptora: '9876543210' },
];

describe('Cartera', () => {
  let fixture: ComponentFixture<Cartera>;
  let component: Cartera;
  let nativeElement: HTMLElement;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Cartera],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ENVIRONMENT, useValue: mockEnvironment },
      ],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Cartera);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Flush the initial polizas request from constructor
    const initialReq = httpTesting.expectOne(`${mockEnvironment.apiBaseUrl}/cartera/polizas`);
    initialReq.flush(mockPolizas);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpTesting.verify();
  });

  // --- Encabezado ---

  it('should render the title "Cartera"', () => {
    // Given
    const title = nativeElement = fixture.nativeElement;

    // Then
    const h1 = title.querySelector('h1');
    expect(h1).toBeTruthy();
    expect(h1!.textContent?.trim()).toBe('Cartera');
  });

  it('should render the total polizas indicator with correct count', () => {
    // Given
    nativeElement = fixture.nativeElement;

    // Then
    const indicators = nativeElement.querySelectorAll('.cartera__indicator');
    expect(indicators.length).toBe(2);
    const polizasIndicator = indicators[0];
    expect(polizasIndicator.textContent).toContain('Total pólizas:');
    expect(polizasIndicator.textContent).toContain('2');
  });

  it('should render the total value indicator formatted as COP', () => {
    // Given
    nativeElement = fixture.nativeElement;

    // Then
    const indicators = nativeElement.querySelectorAll('.cartera__indicator');
    const valorIndicator = indicators[1];
    expect(valorIndicator.textContent).toContain('Valor total:');
    // 1500000 + 800000 = 2300000 → "2.300.000"
    expect(valorIndicator.textContent).toContain('2.300.000');
  });

  it('should render the green check icon for total polizas', () => {
    // Given
    nativeElement = fixture.nativeElement;

    // Then
    const checkIcon = nativeElement.querySelector('.cartera__indicator-icon--check');
    expect(checkIcon).toBeTruthy();
    expect(checkIcon!.classList.contains('pi-check-circle')).toBe(true);
  });

  it('should render the peso icon for total value', () => {
    // Given
    nativeElement = fixture.nativeElement;

    // Then
    const pesoIcon = nativeElement.querySelector('.cartera__indicator-icon--peso');
    expect(pesoIcon).toBeTruthy();
    expect(pesoIcon!.classList.contains('pi-dollar')).toBe(true);
  });

  // --- FiltroBarra ---

  it('should render the FiltroBarra component', () => {
    // Given
    nativeElement = fixture.nativeElement;

    // Then
    const filtroBarra = nativeElement.querySelector('app-filtro-barra');
    expect(filtroBarra).toBeTruthy();
  });

  // --- Tabs ---

  it('should render two tabs: "Mis pólizas" and "Mis finanseguros"', () => {
    // Given
    nativeElement = fixture.nativeElement;

    // Then
    const tabs = nativeElement.querySelectorAll('p-tab');
    expect(tabs.length).toBe(2);
    expect(tabs[0].textContent?.trim()).toBe('Mis pólizas');
    expect(tabs[1].textContent?.trim()).toBe('Mis finanseguros');
  });

  it('should have "polizas" as the default active tab', () => {
    // Given / Then
    expect(component['activeTab']()).toBe('polizas');
  });

  it('should render the polizas tab content by default', () => {
    // Given
    nativeElement = fixture.nativeElement;

    // Then
    const polizasContent = nativeElement.querySelector('[data-testid="tab-polizas"]');
    expect(polizasContent).toBeTruthy();
  });

  // --- API consumption on tab change ---

  it('should call API for finanseguros when switching to finanseguros tab', () => {
    // When
    component['onTabChange']('finanseguros');
    fixture.detectChanges();

    // Then
    const req = httpTesting.expectOne(`${mockEnvironment.apiBaseUrl}/cartera/finanseguros`);
    expect(req.request.method).toBe('GET');
    req.flush(mockFinanseguros);
    fixture.detectChanges();

    expect(component['finanseguros']().length).toBe(1);
  });

  it('should call API for polizas when switching back to polizas tab', () => {
    // Given — switch to finanseguros first
    component['onTabChange']('finanseguros');
    httpTesting.expectOne(`${mockEnvironment.apiBaseUrl}/cartera/finanseguros`).flush(mockFinanseguros);
    fixture.detectChanges();

    // When — switch back to polizas
    component['onTabChange']('polizas');
    fixture.detectChanges();

    // Then
    const req = httpTesting.expectOne(`${mockEnvironment.apiBaseUrl}/cartera/polizas`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPolizas);
  });

  // --- API consumption on filter apply ---

  it('should reload data when onBuscar is called with filters', () => {
    // When
    component['onBuscar']({ texto: 'vida', categoria: 'vida', fecha: null });
    fixture.detectChanges();

    // Then
    const req = httpTesting.expectOne(`${mockEnvironment.apiBaseUrl}/cartera/polizas`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPolizas);
  });

  it('should store the applied filters', () => {
    // Given
    const filters = { texto: 'test', categoria: 'autos', fecha: new Date('2025-01-01') };

    // When
    component['onBuscar'](filters);
    httpTesting.expectOne(`${mockEnvironment.apiBaseUrl}/cartera/polizas`).flush([]);

    // Then
    expect(component['currentFilters']()).toEqual(filters);
  });

  // --- Limpiar filtros ---

  it('should reset filters and reload data when onLimpiar is called', () => {
    // Given — apply some filters first
    component['onBuscar']({ texto: 'test', categoria: 'vida', fecha: new Date() });
    httpTesting.expectOne(`${mockEnvironment.apiBaseUrl}/cartera/polizas`).flush([]);

    // When
    component['onLimpiar']();
    fixture.detectChanges();

    // Then
    const req = httpTesting.expectOne(`${mockEnvironment.apiBaseUrl}/cartera/polizas`);
    req.flush(mockPolizas);
    expect(component['currentFilters']()).toEqual({ texto: '', categoria: null, fecha: null });
  });

  // --- Error handling ---

  it('should set polizas to empty array on API error', () => {
    // When
    component['onLimpiar']();
    fixture.detectChanges();

    // Then
    const req = httpTesting.expectOne(`${mockEnvironment.apiBaseUrl}/cartera/polizas`);
    req.error(new ProgressEvent('error'));
    fixture.detectChanges();

    expect(component['polizas']().length).toBe(0);
  });

  it('should set finanseguros to empty array on API error', () => {
    // When
    component['onTabChange']('finanseguros');
    fixture.detectChanges();

    // Then
    const req = httpTesting.expectOne(`${mockEnvironment.apiBaseUrl}/cartera/finanseguros`);
    req.error(new ProgressEvent('error'));
    fixture.detectChanges();

    expect(component['finanseguros']().length).toBe(0);
  });

  // --- Accessibility ---

  it('should have aria-label on the main section', () => {
    // Given
    nativeElement = fixture.nativeElement;

    // Then
    const section = nativeElement.querySelector('section[aria-label]');
    expect(section).toBeTruthy();
    expect(section!.getAttribute('aria-label')).toBe('Módulo de cartera');
  });

  it('should have aria-hidden on indicator icons', () => {
    // Given
    nativeElement = fixture.nativeElement;

    // Then
    const icons = nativeElement.querySelectorAll('.cartera__indicator-icon');
    icons.forEach((icon) => {
      expect(icon.getAttribute('aria-hidden')).toBe('true');
    });
  });

  // --- Selection logic and Pay button (Task 13.3) ---

  it('should not show the pay button when no polizas are selected', () => {
    // Given
    nativeElement = fixture.nativeElement;

    // Then
    const payBar = nativeElement.querySelector('[data-testid="pay-bar"]');
    expect(payBar).toBeFalsy();
    expect(component['showPayButton']()).toBe(false);
  });

  it('should show the pay button when polizas are selected', () => {
    // Given
    component['selectedPolizas'].set([mockPolizas[0]]);
    fixture.detectChanges();
    nativeElement = fixture.nativeElement;

    // Then
    const payBar = nativeElement.querySelector('[data-testid="pay-bar"]');
    expect(payBar).toBeTruthy();
    expect(component['showPayButton']()).toBe(true);
  });

  it('should display the formatted total in the pay button label', () => {
    // Given
    component['selectedPolizas'].set(mockPolizas);
    fixture.detectChanges();
    nativeElement = fixture.nativeElement;

    // Then — 1500000 + 800000 = 2300000 → "2.300.000"
    const payButton = nativeElement.querySelector('[data-testid="pay-bar"] button');
    expect(payButton).toBeTruthy();
    expect(payButton!.textContent).toContain('Pagar');
    expect(payButton!.textContent).toContain('2.300.000');
  });

  it('should compute totalPagar as sum of selected polizas values', () => {
    // Given
    component['selectedPolizas'].set([mockPolizas[0]]);

    // Then
    expect(component['totalPagar']()).toBe(1500000);

    // When — select both
    component['selectedPolizas'].set(mockPolizas);

    // Then
    expect(component['totalPagar']()).toBe(2300000);
  });

  it('should compute totalPagar as 0 when no polizas are selected', () => {
    // Given
    component['selectedPolizas'].set([]);

    // Then
    expect(component['totalPagar']()).toBe(0);
  });

  it('should hide the pay button when all polizas are deselected', () => {
    // Given — select a poliza first
    component['selectedPolizas'].set([mockPolizas[0]]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="pay-bar"]')).toBeTruthy();

    // When — deselect all
    component['selectedPolizas'].set([]);
    fixture.detectChanges();

    // Then
    expect(fixture.nativeElement.querySelector('[data-testid="pay-bar"]')).toBeFalsy();
    expect(component['showPayButton']()).toBe(false);
  });

  it('should toggle a poliza selection on via togglePolizaSelection', () => {
    // Given
    expect(component['selectedPolizas']().length).toBe(0);

    // When
    component['togglePolizaSelection'](mockPolizas[0]);

    // Then
    expect(component['selectedPolizas']().length).toBe(1);
    expect(component['selectedPolizas']()[0].id).toBe('1');
  });

  it('should toggle a poliza selection off via togglePolizaSelection', () => {
    // Given
    component['selectedPolizas'].set([mockPolizas[0]]);

    // When
    component['togglePolizaSelection'](mockPolizas[0]);

    // Then
    expect(component['selectedPolizas']().length).toBe(0);
  });

  it('should select all polizas via toggleAllPolizas(true)', () => {
    // When
    component['toggleAllPolizas'](true);

    // Then
    expect(component['selectedPolizas']().length).toBe(2);
  });

  it('should deselect all polizas via toggleAllPolizas(false)', () => {
    // Given
    component['selectedPolizas'].set([...mockPolizas]);

    // When
    component['toggleAllPolizas'](false);

    // Then
    expect(component['selectedPolizas']().length).toBe(0);
    expect(component['showPayButton']()).toBe(false);
  });

  it('should update the pay button total when selection changes', () => {
    // Given — select first poliza
    component['selectedPolizas'].set([mockPolizas[0]]);
    fixture.detectChanges();

    // Then — total should be 1500000 → "1.500.000"
    let payButton = fixture.nativeElement.querySelector('[data-testid="pay-bar"] button');
    expect(payButton!.textContent).toContain('1.500.000');

    // When — select both
    component['selectedPolizas'].set(mockPolizas);
    fixture.detectChanges();

    // Then — total should be 2300000 → "2.300.000"
    payButton = fixture.nativeElement.querySelector('[data-testid="pay-bar"] button');
    expect(payButton!.textContent).toContain('2.300.000');
  });
});
