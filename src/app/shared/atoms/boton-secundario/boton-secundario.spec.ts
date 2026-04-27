import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { describe, it, expect, beforeEach } from 'vitest';
import { BotonSecundario } from './boton-secundario';

/**
 * Unit tests para BotonSecundario.
 *
 * Verifica: renderizado del label, clase CSS btn-secondary,
 * emisión del evento clicked, estado disabled y actualización dinámica.
 *
 * Validates: Requirement 11.5
 */

/** Componente host para testear BotonSecundario con inputs/outputs. */
@Component({
  selector: 'app-test-host',
  imports: [BotonSecundario],
  template: `
    <app-boton-secundario
      [label]="label()"
      [disabled]="disabled()"
      (clicked)="onClicked()"
    />
  `,
})
class TestHostComponent {
  readonly label = signal('Acción');
  readonly disabled = signal(false);
  clickCount = 0;

  onClicked(): void {
    this.clickCount++;
  }
}

describe('BotonSecundario', () => {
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

  /** Retorna el elemento <button> nativo del componente. */
  function getButton(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('button') as HTMLButtonElement;
  }

  it('should render the label text', () => {
    // Given
    const button = getButton();

    // Then
    expect(button.textContent?.trim()).toBe('Acción');
  });

  it('should apply the btn-secondary CSS class', () => {
    // Given
    const button = getButton();

    // Then
    expect(button.classList.contains('btn-secondary')).toBe(true);
  });

  it('should emit clicked event on click', () => {
    // Given
    const button = getButton();

    // When
    button.click();

    // Then
    expect(host.clickCount).toBe(1);
  });

  it('should not be disabled by default', () => {
    // Given
    const button = getButton();

    // Then
    expect(button.disabled).toBe(false);
  });

  it('should be disabled when disabled input is true', () => {
    // Given
    host.disabled.set(true);
    fixture.detectChanges();

    // When
    const button = getButton();

    // Then
    expect(button.disabled).toBe(true);
  });

  it('should not emit clicked event when disabled', () => {
    // Given
    host.disabled.set(true);
    fixture.detectChanges();
    const button = getButton();

    // When
    button.click();

    // Then
    expect(host.clickCount).toBe(0);
  });

  it('should update label when input changes', () => {
    // Given
    host.label.set('Nuevo texto');
    fixture.detectChanges();

    // When
    const button = getButton();

    // Then
    expect(button.textContent?.trim()).toBe('Nuevo texto');
  });
});
