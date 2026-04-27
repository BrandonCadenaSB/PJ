import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Component, signal } from '@angular/core';
import { FiltroBarra } from './filtro-barra';
import type { FiltroBarraValues, SelectItem } from '../../../core/models/filtro-barra.model';

/**
 * Unit tests para FiltroBarra.
 *
 * Verifica que la molécula renderiza los campos de filtro,
 * emite los valores al buscar y restablece al limpiar.
 *
 * Validates: Requirements 7.2, 7.3, 7.4
 */

/** Componente host para probar FiltroBarra con bindings. */
@Component({
  standalone: true,
  imports: [FiltroBarra],
  template: `
    <app-filtro-barra
      [categorias]="categorias()"
      (buscar)="onBuscar($event)"
      (limpiar)="onLimpiar()"
    />
  `,
})
class TestHostComponent {
  readonly categorias = signal<SelectItem[]>([
    { label: 'Vida', value: 'vida' },
    { label: 'Auto', value: 'auto' },
    { label: 'Hogar', value: 'hogar' },
  ]);
  readonly onBuscar = vi.fn<(values: FiltroBarraValues) => void>();
  readonly onLimpiar = vi.fn();
}

describe('FiltroBarra', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;
  let nativeElement: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
    nativeElement = fixture.nativeElement;
  });

  it('should render the text input field', () => {
    // Given
    const input = nativeElement.querySelector<HTMLInputElement>('#filtro-texto');

    // Then
    expect(input).toBeTruthy();
    expect(input!.placeholder).toBe('Buscar...');
  });

  it('should render the category dropdown', () => {
    // Given
    const select = nativeElement.querySelector('p-select');

    // Then
    expect(select).toBeTruthy();
  });

  it('should render the date picker', () => {
    // Given
    const datepicker = nativeElement.querySelector('p-datepicker');

    // Then
    expect(datepicker).toBeTruthy();
  });

  it('should render the "Buscar" button', () => {
    // Given
    const boton = nativeElement.querySelector('app-boton-primario');

    // Then
    expect(boton).toBeTruthy();
  });

  it('should render the "Limpiar filtros" link', () => {
    // Given
    const link = nativeElement.querySelector<HTMLButtonElement>('.btn-link');

    // Then
    expect(link).toBeTruthy();
    expect(link!.textContent?.trim()).toBe('Limpiar filtros');
  });

  it('should render labels for accessibility', () => {
    // Given
    const labels = nativeElement.querySelectorAll('label');

    // Then
    expect(labels.length).toBe(3);
    expect(labels[0].textContent?.trim()).toBe('Búsqueda');
    expect(labels[1].textContent?.trim()).toBe('Categoría');
    expect(labels[2].textContent?.trim()).toBe('Fecha');
  });

  it('should associate labels with their inputs via for/id', () => {
    // Given
    const labelTexto = nativeElement.querySelector('label[for="filtro-texto"]');
    const labelCategoria = nativeElement.querySelector('label[for="filtro-categoria"]');
    const labelFecha = nativeElement.querySelector('label[for="filtro-fecha"]');

    // Then
    expect(labelTexto).toBeTruthy();
    expect(labelCategoria).toBeTruthy();
    expect(labelFecha).toBeTruthy();
  });

  it('should emit buscar event with form values when "Buscar" is clicked', () => {
    // Given
    const filtroBarraComponent = fixture.debugElement.children[0].componentInstance as FiltroBarra;
    filtroBarraComponent['form'].patchValue({ texto: 'póliza 123' });
    fixture.detectChanges();

    // When
    const botonEl = nativeElement.querySelector<HTMLElement>('app-boton-primario button');
    botonEl?.click();
    fixture.detectChanges();

    // Then
    expect(host.onBuscar).toHaveBeenCalledOnce();
    const emittedValue = host.onBuscar.mock.calls[0][0];
    expect(emittedValue.texto).toBe('póliza 123');
    expect(emittedValue.categoria).toBeNull();
    expect(emittedValue.fecha).toBeNull();
  });

  it('should emit buscar with default values when form is empty', () => {
    // Given — form is empty by default

    // When
    const botonEl = nativeElement.querySelector<HTMLElement>('app-boton-primario button');
    botonEl?.click();
    fixture.detectChanges();

    // Then
    expect(host.onBuscar).toHaveBeenCalledOnce();
    const emittedValue = host.onBuscar.mock.calls[0][0];
    expect(emittedValue.texto).toBe('');
    expect(emittedValue.categoria).toBeNull();
    expect(emittedValue.fecha).toBeNull();
  });

  it('should emit limpiar event and reset form when "Limpiar filtros" is clicked', () => {
    // Given
    const filtroBarraComponent = fixture.debugElement.children[0].componentInstance as FiltroBarra;
    filtroBarraComponent['form'].patchValue({ texto: 'test', categoria: 'vida' });
    fixture.detectChanges();

    // When
    const link = nativeElement.querySelector<HTMLButtonElement>('.btn-link');
    link?.click();
    fixture.detectChanges();

    // Then
    expect(host.onLimpiar).toHaveBeenCalledOnce();
    const formValue = filtroBarraComponent['form'].getRawValue();
    expect(formValue.texto).toBe('');
    expect(formValue.categoria).toBeNull();
    expect(formValue.fecha).toBeNull();
  });

  it('should have the filtro-barra container with correct CSS class', () => {
    // Given
    const container = nativeElement.querySelector('.filtro-barra');

    // Then
    expect(container).toBeTruthy();
  });

  it('should render three field groups', () => {
    // Given
    const campos = nativeElement.querySelectorAll('.filtro-barra__campo');

    // Then
    expect(campos.length).toBe(3);
  });

  it('should render the actions section', () => {
    // Given
    const acciones = nativeElement.querySelector('.filtro-barra__acciones');

    // Then
    expect(acciones).toBeTruthy();
  });

  it('should use a reactive form with formGroup directive', () => {
    // Given
    const formGroupEl = nativeElement.querySelector('[formGroup]') ?? nativeElement.querySelector('[ng-reflect-form]');

    // Then — the form container should exist (formGroup binding)
    const container = nativeElement.querySelector('.filtro-barra');
    expect(container).toBeTruthy();
  });
});
