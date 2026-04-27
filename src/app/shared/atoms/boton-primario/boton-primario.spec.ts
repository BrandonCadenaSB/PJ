import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Component, signal } from '@angular/core';
import { BotonPrimario } from './boton-primario';

/**
 * Unit tests para BotonPrimario.
 *
 * Verifica que el átomo renderiza correctamente el label,
 * respeta el estado disabled y emite el evento clicked.
 *
 * Validates: Requirement 11.5
 */

/** Componente host para probar BotonPrimario con bindings. */
@Component({
  standalone: true,
  imports: [BotonPrimario],
  template: `
    <app-boton-primario
      [label]="label()"
      [disabled]="disabled()"
      (clicked)="onClicked()"
    />
  `,
})
class TestHostComponent {
  readonly label = signal('Buscar');
  readonly disabled = signal(false);
  readonly onClicked = vi.fn();
}

describe('BotonPrimario', () => {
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

  it('should render the label text', () => {
    // Given
    const button = fixture.nativeElement.querySelector('button');

    // Then
    expect(button.textContent.trim()).toBe('Buscar');
  });

  it('should apply the btn-primary CSS class', () => {
    // Given
    const button = fixture.nativeElement.querySelector('button');

    // Then
    expect(button.classList.contains('btn-primary')).toBe(true);
  });

  it('should not be disabled by default', () => {
    // Given
    const button = fixture.nativeElement.querySelector('button');

    // Then
    expect(button.disabled).toBe(false);
  });

  it('should be disabled when disabled input is true', () => {
    // Given
    host.disabled.set(true);
    fixture.detectChanges();

    // When
    const button = fixture.nativeElement.querySelector('button');

    // Then
    expect(button.disabled).toBe(true);
  });

  it('should emit clicked event when button is clicked', () => {
    // Given
    const button = fixture.nativeElement.querySelector('button');

    // When
    button.click();

    // Then
    expect(host.onClicked).toHaveBeenCalledOnce();
  });

  it('should not emit clicked event when disabled', () => {
    // Given
    host.disabled.set(true);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button');

    // When
    button.click();

    // Then
    expect(host.onClicked).not.toHaveBeenCalled();
  });

  it('should update label when input changes', () => {
    // Given
    const button = fixture.nativeElement.querySelector('button');
    expect(button.textContent.trim()).toBe('Buscar');

    // When
    host.label.set('Pagar');
    fixture.detectChanges();

    // Then
    expect(button.textContent.trim()).toBe('Pagar');
  });

  it('should have type="button" to prevent form submission', () => {
    // Given
    const button = fixture.nativeElement.querySelector('button');

    // Then
    expect(button.type).toBe('button');
  });
});
