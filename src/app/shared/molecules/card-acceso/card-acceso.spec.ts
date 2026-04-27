import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CardAcceso } from './card-acceso';

/**
 * Unit tests para CardAcceso.
 *
 * Verifica: renderizado de ícono, título, descripción,
 * presencia del botón CTA secundario y navegación al hacer clic.
 *
 * Validates: Requirements 6.2, 6.3
 */

/** Componente host para testear CardAcceso con inputs. */
@Component({
  selector: 'app-test-host',
  imports: [CardAcceso],
  template: `
    <app-card-acceso
      [titulo]="titulo()"
      [descripcion]="descripcion()"
      [icono]="icono()"
      [ruta]="ruta()"
    />
  `,
})
class TestHostComponent {
  readonly titulo = signal('Cartera');
  readonly descripcion = signal('Consulta y paga tus pólizas');
  readonly icono = signal('pi pi-file');
  readonly ruta = signal('/cartera');
}

describe('CardAcceso', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockRouter = { navigate: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [{ provide: Router, useValue: mockRouter }],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render the titulo text', () => {
    // Given
    const titulo = fixture.nativeElement.querySelector('.card-acceso__titulo');

    // Then
    expect(titulo.textContent.trim()).toBe('Cartera');
  });

  it('should render the descripcion text', () => {
    // Given
    const descripcion = fixture.nativeElement.querySelector('.card-acceso__descripcion');

    // Then
    expect(descripcion.textContent.trim()).toBe('Consulta y paga tus pólizas');
  });

  it('should render the icon with the correct class', () => {
    // Given
    const icon = fixture.nativeElement.querySelector('.card-acceso__icon');

    // Then
    expect(icon).toBeTruthy();
    expect(icon.classList.contains('pi')).toBe(true);
    expect(icon.classList.contains('pi-file')).toBe(true);
  });

  it('should mark the icon as aria-hidden', () => {
    // Given
    const icon = fixture.nativeElement.querySelector('.card-acceso__icon');

    // Then
    expect(icon.getAttribute('aria-hidden')).toBe('true');
  });

  it('should render the BotonSecundario with label "Ver más"', () => {
    // Given
    const button = fixture.nativeElement.querySelector('app-boton-secundario button');

    // Then
    expect(button).toBeTruthy();
    expect(button.textContent.trim()).toBe('Ver más');
  });

  it('should navigate to the configured ruta when button is clicked', () => {
    // Given
    const button = fixture.nativeElement.querySelector('app-boton-secundario button');

    // When
    button.click();

    // Then
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/cartera']);
  });

  it('should update titulo when input changes', () => {
    // Given
    host.titulo.set('Historial de pagos');
    fixture.detectChanges();

    // When
    const titulo = fixture.nativeElement.querySelector('.card-acceso__titulo');

    // Then
    expect(titulo.textContent.trim()).toBe('Historial de pagos');
  });

  it('should update descripcion when input changes', () => {
    // Given
    host.descripcion.set('Consulta tus pagos');
    fixture.detectChanges();

    // When
    const descripcion = fixture.nativeElement.querySelector('.card-acceso__descripcion');

    // Then
    expect(descripcion.textContent.trim()).toBe('Consulta tus pagos');
  });

  it('should navigate to updated ruta when ruta input changes', () => {
    // Given
    host.ruta.set('/historial-pagos');
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('app-boton-secundario button');

    // When
    button.click();

    // Then
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/historial-pagos']);
  });

  it('should have the card-acceso article element', () => {
    // Given
    const article = fixture.nativeElement.querySelector('article.card-acceso');

    // Then
    expect(article).toBeTruthy();
  });
});
