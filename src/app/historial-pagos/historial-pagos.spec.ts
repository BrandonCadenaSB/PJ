import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { By } from '@angular/platform-browser';

import { HistorialPagos } from './historial-pagos';
import { ENVIRONMENT } from '../environments/environment';
import type { Pago } from '../core/models/pago.model';

/** Datos mock de pagos para los tests. */
const MOCK_PAGOS: Pago[] = [
  {
    id: '1',
    fecha: '2025-01-15',
    referencia: 'REF-001',
    autorizacionCus: 'CUS-ABC123',
    metodoPago: 'PSE',
    valor: 1250000,
    estado: 'aprobado',
  },
  {
    id: '2',
    fecha: '2025-02-20',
    referencia: 'REF-002',
    autorizacionCus: 'CUS-DEF456',
    metodoPago: 'Tarjeta de crédito',
    valor: 500000,
    estado: 'rechazado',
  },
];

const MOCK_ENVIRONMENT = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/api/v1',
  tenantId: 'test-tenant',
  recaptchaSiteKey: '',
  features: { transferencias: false, adminUsuarios: false },
};

describe('HistorialPagos', () => {
  let fixture: ComponentFixture<HistorialPagos>;
  let component: HistorialPagos;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HistorialPagos],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ENVIRONMENT, useValue: MOCK_ENVIRONMENT },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HistorialPagos);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  // --- Breadcrumb ---

  it('should render breadcrumb component', () => {
    // Given / When
    const breadcrumb = fixture.debugElement.query(By.css('p-breadcrumb'));

    // Then
    expect(breadcrumb).toBeTruthy();
  });

  it('should have breadcrumb home item with routerLink to /dashboard', () => {
    // Given / When
    const breadcrumb = fixture.debugElement.query(By.css('p-breadcrumb'));

    // Then
    expect(breadcrumb.componentInstance.home).toEqual(
      expect.objectContaining({ routerLink: '/dashboard', icon: 'pi pi-home' }),
    );
  });

  it('should have breadcrumb item "Historial de pagos"', () => {
    // Given / When
    const breadcrumb = fixture.debugElement.query(By.css('p-breadcrumb'));
    const items = breadcrumb.componentInstance.model;

    // Then
    expect(items).toHaveLength(1);
    expect(items[0].label).toBe('Historial de pagos');
  });

  // --- Header ---

  it('should render header with title "Historial de pagos"', () => {
    // Given / When
    const titulo = fixture.debugElement.query(By.css('.historial-pagos__titulo'));

    // Then
    expect(titulo).toBeTruthy();
    expect(titulo.nativeElement.textContent.trim()).toBe('Historial de pagos');
  });

  it('should render header icon with pi-clock class', () => {
    // Given / When
    const icon = fixture.debugElement.query(By.css('.historial-pagos__header-icon'));

    // Then
    expect(icon).toBeTruthy();
    expect(icon.nativeElement.classList).toContain('pi-clock');
  });

  it('should set aria-hidden on header icon', () => {
    // Given / When
    const icon = fixture.debugElement.query(By.css('.historial-pagos__header-icon'));

    // Then
    expect(icon.nativeElement.getAttribute('aria-hidden')).toBe('true');
  });

  // --- Search field ---

  it('should render search input with label', () => {
    // Given / When
    const label = fixture.debugElement.query(By.css('label[for="buscar-referencia"]'));
    const input = fixture.debugElement.query(By.css('#buscar-referencia'));

    // Then
    expect(label).toBeTruthy();
    expect(label.nativeElement.textContent.trim()).toBe('Buscar por referencia');
    expect(input).toBeTruthy();
  });

  it('should render search button with aria-label', () => {
    // Given / When
    const btn = fixture.debugElement.query(By.css('.historial-pagos__btn-buscar'));

    // Then
    expect(btn).toBeTruthy();
    expect(btn.nativeElement.getAttribute('aria-label')).toBe('Buscar pagos por referencia');
  });

  // --- Search by reference ---

  it('should call API and filter results when searching by reference', () => {
    // Given
    (component as any).searchRef.set('REF-001');
    fixture.detectChanges();

    // When
    (component as any).buscarPorReferencia();

    // Then
    const req = httpMock.expectOne(
      `${MOCK_ENVIRONMENT.apiBaseUrl}/historial-pagos`,
    );
    expect(req.request.method).toBe('GET');
    req.flush(MOCK_PAGOS);

    expect((component as any).pagos()).toHaveLength(1);
    expect((component as any).pagos()[0].referencia).toBe('REF-001');
  });

  it('should not call API when search reference is empty', () => {
    // Given
    (component as any).searchRef.set('   ');
    fixture.detectChanges();

    // When
    (component as any).buscarPorReferencia();

    // Then
    httpMock.expectNone(`${MOCK_ENVIRONMENT.apiBaseUrl}/historial-pagos`);
  });

  // --- Table columns ---

  it('should render table with correct column headers', () => {
    // Given / When
    const headers = fixture.debugElement.queryAll(By.css('p-table th'));
    const headerTexts = headers.map((h) => h.nativeElement.textContent.trim());

    // Then
    expect(headerTexts).toEqual([
      'Fecha',
      'Referencia',
      'Autorización CUS',
      'Método de pago',
      'Valor',
      'Estado',
      'Acciones',
    ]);
  });

  // --- Table data rendering ---

  it('should render payment rows with correct data after search', () => {
    // Given
    (component as any).searchRef.set('REF');
    (component as any).buscarPorReferencia();
    const req = httpMock.expectOne(
      `${MOCK_ENVIRONMENT.apiBaseUrl}/historial-pagos`,
    );
    req.flush(MOCK_PAGOS);
    fixture.detectChanges();

    // When
    const rows = fixture.debugElement.queryAll(By.css('p-table tbody tr'));

    // Then
    expect(rows.length).toBe(2);
  });

  // --- Badge estado ---

  it('should render BadgeEstado for each payment row', () => {
    // Given
    (component as any).pagos.set(MOCK_PAGOS);
    fixture.detectChanges();

    // When
    const badges = fixture.debugElement.queryAll(By.css('app-badge-estado'));

    // Then
    expect(badges).toHaveLength(2);
  });

  // --- Download button ---

  it('should render download button with aria-label for each row', () => {
    // Given
    (component as any).pagos.set(MOCK_PAGOS);
    fixture.detectChanges();

    // When
    const buttons = fixture.debugElement.queryAll(
      By.css('.historial-pagos__btn-descarga'),
    );

    // Then
    expect(buttons).toHaveLength(2);
    expect(buttons[0].nativeElement.getAttribute('aria-label')).toBe(
      'Descargar comprobante de pago REF-001',
    );
    expect(buttons[1].nativeElement.getAttribute('aria-label')).toBe(
      'Descargar comprobante de pago REF-002',
    );
  });

  it('should render download icon inside download button', () => {
    // Given
    (component as any).pagos.set(MOCK_PAGOS);
    fixture.detectChanges();

    // When
    const icons = fixture.debugElement.queryAll(
      By.css('.historial-pagos__btn-descarga .pi-download'),
    );

    // Then
    expect(icons).toHaveLength(2);
  });

  it('should call API to download comprobante when download button is clicked', () => {
    // Given
    (component as any).pagos.set(MOCK_PAGOS);
    fixture.detectChanges();
    const buttons = fixture.debugElement.queryAll(
      By.css('.historial-pagos__btn-descarga'),
    );

    // When
    buttons[0].nativeElement.click();

    // Then
    const req = httpMock.expectOne(
      `${MOCK_ENVIRONMENT.apiBaseUrl}/historial-pagos/1/comprobante`,
    );
    expect(req.request.method).toBe('GET');
    req.flush(new Blob(['pdf-content'], { type: 'application/pdf' }));
  });

  // --- Empty state ---

  it('should show empty message when no pagos are loaded', () => {
    // Given / When
    const emptyMsg = fixture.debugElement.query(By.css('.historial-pagos__vacio'));

    // Then
    expect(emptyMsg).toBeTruthy();
    expect(emptyMsg.nativeElement.textContent.trim()).toContain(
      'No se encontraron pagos',
    );
  });

  // --- CurrencyCopPipe in table ---

  it('should format valor column with CurrencyCopPipe', () => {
    // Given
    (component as any).pagos.set([MOCK_PAGOS[0]]);
    fixture.detectChanges();

    // When
    const cells = fixture.debugElement.queryAll(By.css('p-table tbody td'));
    const valorCell = cells[4]; // 5th column: Valor

    // Then
    expect(valorCell.nativeElement.textContent.trim()).toContain('1.250.000');
  });
});
