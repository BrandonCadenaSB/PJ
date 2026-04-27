import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { BadgeEstado } from './badge-estado';

/**
 * Componente host para testear BadgeEstado con input signal.
 * Usa signal para evitar ExpressionChangedAfterItHasBeenCheckedError.
 */
@Component({
  imports: [BadgeEstado],
  template: `<app-badge-estado [estado]="estado()" />`,
})
class TestHostComponent {
  readonly estado = signal<'aprobado' | 'rechazado'>('aprobado');
}

describe('BadgeEstado', () => {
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

  // --- Estado 'aprobado' ---

  it('should render p-tag with value "Aprobado" when estado is aprobado', () => {
    // Given
    host.estado.set('aprobado');
    fixture.detectChanges();

    // When
    const tagEl = fixture.debugElement.query(By.css('p-tag'));

    // Then
    expect(tagEl).toBeTruthy();
    expect(tagEl.componentInstance.value).toBe('Aprobado');
  });

  it('should set severity to "success" when estado is aprobado', () => {
    // Given
    host.estado.set('aprobado');
    fixture.detectChanges();

    // When
    const tagEl = fixture.debugElement.query(By.css('p-tag'));

    // Then
    expect(tagEl.componentInstance.severity).toBe('success');
  });

  it('should apply badge-estado--aprobado CSS class when estado is aprobado', () => {
    // Given
    host.estado.set('aprobado');
    fixture.detectChanges();

    // When
    const badgeEl = fixture.debugElement.query(By.css('.badge-estado--aprobado'));

    // Then
    expect(badgeEl).toBeTruthy();
  });

  // --- Estado 'rechazado' ---

  it('should render p-tag with value "Rechazado" when estado is rechazado', () => {
    // Given
    host.estado.set('rechazado');
    fixture.detectChanges();

    // When
    const tagEl = fixture.debugElement.query(By.css('p-tag'));

    // Then
    expect(tagEl).toBeTruthy();
    expect(tagEl.componentInstance.value).toBe('Rechazado');
  });

  it('should set severity to "danger" when estado is rechazado', () => {
    // Given
    host.estado.set('rechazado');
    fixture.detectChanges();

    // When
    const tagEl = fixture.debugElement.query(By.css('p-tag'));

    // Then
    expect(tagEl.componentInstance.severity).toBe('danger');
  });

  it('should apply badge-estado--rechazado CSS class when estado is rechazado', () => {
    // Given
    host.estado.set('rechazado');
    fixture.detectChanges();

    // When
    const badgeEl = fixture.debugElement.query(By.css('.badge-estado--rechazado'));

    // Then
    expect(badgeEl).toBeTruthy();
  });

  // --- Cambio dinámico de estado ---

  it('should update from aprobado to rechazado dynamically', () => {
    // Given
    host.estado.set('aprobado');
    fixture.detectChanges();

    // When
    host.estado.set('rechazado');
    fixture.detectChanges();
    const tagEl = fixture.debugElement.query(By.css('p-tag'));

    // Then
    expect(tagEl.componentInstance.value).toBe('Rechazado');
    expect(tagEl.componentInstance.severity).toBe('danger');
  });

  it('should set rounded to true on p-tag', () => {
    // Given / When
    const tagEl = fixture.debugElement.query(By.css('p-tag'));

    // Then
    expect(tagEl.componentInstance.rounded).toBe(true);
  });
});
